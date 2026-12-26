package com.aistudio.tgpuwellness.krmtqz.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.R
import com.aistudio.tgpuwellness.krmtqz.data.AppStrings
import com.aistudio.tgpuwellness.krmtqz.data.SeedContent
import com.aistudio.tgpuwellness.krmtqz.data.WellnessArticle
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ArabicFontFamily
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel

@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
fun LearnScreen(
    state: WellnessPersistedState,
    strings: AppStrings,
    viewModel: WellnessViewModel,
) {
    var search by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }
    var faqFilter by remember { mutableStateOf("all") }
    var expandedFaqId by remember { mutableStateOf<String?>(null) }
    var openArticle by remember { mutableStateOf<WellnessArticle?>(null) }

    val categories = listOf("All") + SeedContent.ARTICLES.map { it.category }.distinct()
    val filteredArticles = SeedContent.ARTICLES.filter { art ->
        val matchesCat = selectedCategory == "All" || art.category == selectedCategory
        val q = search.trim().lowercase()
        val matchesQ = q.isEmpty() ||
            art.title.get(state.language).lowercase().contains(q) ||
            art.summary.get(state.language).lowercase().contains(q) ||
            art.category.lowercase().contains(q)
        matchesCat && matchesQ
    }
    val filteredFaqs = SeedContent.FAQS.filter { faqFilter == "all" || it.category == faqFilter }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Image(
                painter = painterResource(R.drawable.library_family_wellness),
                contentDescription = "Wellness library header",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxWidth().height(126.dp).clip(MaterialTheme.shapes.large),
            )
        }

        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(modifier = Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Wellness Library", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "${state.readArticleIds.size}/${SeedContent.ARTICLES.size} read · ${state.bookmarkedArticleIds.size} saved",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Sakinah", style = MaterialTheme.typography.labelMedium)
                        Switch(checked = state.sakinahAdhkarEnabled, onCheckedChange = { viewModel.setSakinahEnabled(it) })
                    }
                }
            }
        }

        if (state.sakinahAdhkarEnabled) {
            items(SeedContent.SAKINAH_ITEMS, key = { it.id }) { sk ->
                val reflected = sk.id in state.sakinahReflectedIds
                Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(sk.title, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onTertiaryContainer)
                            IconButton(onClick = { viewModel.toggleSakinahReflected(sk.id) }) {
                                Icon(
                                    Icons.Rounded.CheckCircle,
                                    contentDescription = "Mark reflected",
                                    tint = if (reflected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onTertiaryContainer.copy(alpha = 0.4f),
                                )
                            }
                        }
                        Text(sk.arabic, fontFamily = ArabicFontFamily, style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onTertiaryContainer)
                        Text(sk.transliteration, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onTertiaryContainer.copy(alpha = 0.85f))
                        Text(sk.meaning.get(state.language), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onTertiaryContainer)
                        Text(sk.source, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onTertiaryContainer.copy(alpha = 0.7f))
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = search,
                    onValueChange = { search = it },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    placeholder = { Text(strings.searchPlaceholder) },
                    modifier = Modifier.fillMaxWidth().testTag("library_search_input"),
                    singleLine = true,
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    categories.forEach { cat ->
                        FilterChip(selected = selectedCategory == cat, onClick = { selectedCategory = cat }, label = { Text(cat) })
                    }
                }
            }
        }

        items(filteredArticles, key = { it.id }) { art ->
            val saved = art.id in state.bookmarkedArticleIds
            val read = art.id in state.readArticleIds
            Card(
                modifier = Modifier.fillMaxWidth().clickable { openArticle = art }.testTag("article_${art.id}"),
                shape = MaterialTheme.shapes.large,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("${art.category} · ${art.readMinutes} min read", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        IconButton(onClick = { viewModel.toggleBookmark(art.id) }) {
                            Icon(if (saved) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder, contentDescription = strings.saveLabel)
                        }
                    }
                    Text(art.title.get(state.language), style = MaterialTheme.typography.titleMedium)
                    Text(art.summary.get(state.language), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (read) {
                        Text("✓ ${strings.readDone}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary)
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("FAQ", style = MaterialTheme.typography.titleMedium)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("all", "routines", "privacy", "safety", "access").forEach { cat ->
                        FilterChip(selected = faqFilter == cat, onClick = { faqFilter = cat }, label = { Text(cat.replaceFirstChar { it.uppercase() }) })
                    }
                }
            }
        }

        items(filteredFaqs, key = { it.id }) { faq ->
            val expanded = expandedFaqId == faq.id
            Card(
                modifier = Modifier.fillMaxWidth().clickable { expandedFaqId = if (expanded) null else faq.id },
                shape = MaterialTheme.shapes.medium,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(faq.question.get(state.language), style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f))
                        Icon(if (expanded) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore, contentDescription = null)
                    }
                    if (expanded) {
                        Text(faq.answer.get(state.language), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }

    openArticle?.let { art ->
        ModalBottomSheet(onDismissRequest = { openArticle = null }) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 28.dp).verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(art.category, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                Text(art.title.get(state.language), style = MaterialTheme.typography.headlineSmall)
                Text("${art.author} · ${art.reviewedDate} · ${art.sourceName}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(modifier = Modifier.height(4.dp))
                art.body.get(state.language).forEach { para ->
                    Text(para, style = MaterialTheme.typography.bodyMedium)
                }
                Spacer(modifier = Modifier.height(8.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = { viewModel.markArticleRead(art.id); openArticle = null }, modifier = Modifier.weight(1f)) {
                        Text(if (art.id in state.readArticleIds) strings.readDone else strings.markRead)
                    }
                    OutlinedButton(onClick = { viewModel.toggleBookmark(art.id) }, modifier = Modifier.weight(1f)) {
                        Text(if (art.id in state.bookmarkedArticleIds) strings.savedLabel else strings.saveLabel)
                    }
                }
            }
        }
    }
}
