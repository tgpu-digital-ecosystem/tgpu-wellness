# Add project specific ProGuard rules here.
-keepattributes *Annotation*, Signature
-keepclassmembers class * {
    @com.google.firebase.firestore.PropertyName <fields>;
    @com.google.firebase.firestore.PropertyName <methods>;
}
-keep class com.aistudio.tgpuwellness.krmtqz.data.** { *; }
