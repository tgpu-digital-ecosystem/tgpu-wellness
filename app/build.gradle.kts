import java.util.Locale
import java.security.KeyStore
import java.security.MessageDigest

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.google.services)
}

// Release credentials must refer to the existing, owner-authorized upload key.
// There is intentionally no debug-key fallback in a release build.
val releaseStorePath = providers.environmentVariable("RELEASE_STORE_FILE").orNull
val releaseStorePassword = providers.environmentVariable("RELEASE_STORE_PASSWORD").orNull
val releaseAlias = providers.environmentVariable("RELEASE_KEY_ALIAS").orNull
val releaseKeyPassword = providers.environmentVariable("RELEASE_KEY_PASSWORD").orNull
val expectedSigner = providers.environmentVariable("RELEASE_CERT_SHA256").orNull
    ?.replace(":", "")?.uppercase(Locale.ROOT)
val releaseSigningComplete = listOf(releaseStorePath, releaseStorePassword, releaseAlias,
    releaseKeyPassword, expectedSigner).all { !it.isNullOrBlank() }

android {
    namespace = "com.aistudio.tgpuwellness.krmtqz"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.aistudio.tgpuwellness.krmtqz"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "2.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        if (releaseSigningComplete) {
            create("ownerRelease") {
                storeFile = file(requireNotNull(releaseStorePath))
                storePassword = releaseStorePassword
                keyAlias = releaseAlias
                keyPassword = releaseKeyPassword
            }
        }
        create("debugConfig") {
            val keystoreFile = file("${rootDir}/debug.keystore")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = "android"
                keyAlias = "androiddebugkey"
                keyPassword = "android"
            }
        }
    }

    buildTypes {
        debug {
            val keystoreFile = file("${rootDir}/debug.keystore")
            if (keystoreFile.exists()) {
                signingConfig = signingConfigs.getByName("debugConfig")
            }
        }
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (releaseSigningComplete) {
                signingConfig = signingConfigs.getByName("ownerRelease")
            } else {
                signingConfig = null
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

// Check signer before packaging; no secret values are logged.
val verifyOwnerReleaseSigner by tasks.registering {
    doLast {
        require(releaseSigningComplete) { "Verified original release-signing inputs are required; debug signing is not permitted." }
        require(expectedSigner!!.matches(Regex("[0-9A-F]{64}"))) { "A pinned SHA-256 certificate is required." }
        val keyFile = file(requireNotNull(releaseStorePath))
        require(keyFile.isFile) { "Authorized release keystore unavailable." }
        val keyStore = KeyStore.getInstance(
            keyFile, requireNotNull(releaseStorePassword).toCharArray()
        )
        val alias = requireNotNull(releaseAlias)
        require(keyStore.isKeyEntry(alias)) { "Release key alias unavailable." }
        val cert = requireNotNull(keyStore.getCertificate(alias)) { "Release certificate unavailable." }
        val digest = MessageDigest.getInstance("SHA-256")
            .digest(cert.encoded).joinToString("") { "%02X".format(it.toInt() and 0xFF) }
        require(digest == expectedSigner) { "Release certificate does not match the authorized fingerprint." }
    }
}
tasks.matching { it.name in setOf("packageRelease", "packageReleaseBundle", "signReleaseBundle", "bundleRelease", "assembleRelease") }
    .configureEach { dependsOn(verifyOwnerReleaseSigner) }


dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)
    implementation(libs.androidx.compose.foundation)
    implementation(libs.androidx.compose.animation)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.play.services)

    implementation(libs.androidx.credentials)
    implementation(libs.androidx.credentials.play.services)
    implementation(libs.googleid)
    implementation(libs.androidx.health.connect)

    implementation(platform(libs.firebase.bom))
    implementation(libs.firebase.firestore)
    implementation(libs.firebase.auth)
    implementation(libs.firebase.ai)
    implementation(libs.firebase.appcheck.recaptcha)
    debugImplementation(libs.firebase.appcheck.debug)
}
