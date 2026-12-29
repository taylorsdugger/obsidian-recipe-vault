/**
 * English (canonical) UI strings for Recipe Vault.
 *
 * Every other locale file implements `Partial<TranslationMap>` (or the full
 * `TranslationMap`), falling back to English for any key that hasn't been
 * translated yet. Placeholders use `{name}` syntax.
 */
export const en = {
  // Language names / meta
  "lang.matchObsidian": "Match Obsidian ({language})",

  // Ribbon & Commands
  "cmd.openGallery": "Open recipe gallery",
  "cmd.importRecipe": "Import recipe",
  "cmd.addFromPhoto": "Add recipe from photo",
  "cmd.markMade": "Mark recipe as made",
  "cmd.startCookMode": "Start cook mode",
  "cmd.addToShoppingList": "Add checked ingredients to shopping list",
  "cmd.batchImport": "Batch import recipes from URL list",
  "cmd.clearShoppingList": "Clear checked items from shopping list",
  "cmd.importFile": "Import recipe from JSON-LD or Cooklang file",
  "cmd.importFolder": "Import recipes from folder",
  "cmd.exportJsonLd": "Export recipe as JSON-LD file",
  "cmd.exportCooklang": "Export recipe as Cooklang file",
  "cmd.exportPdf": "Export recipe as PDF",
  "cmd.newRecipeStub": "Add recipe (manual)",
  "cmd.backfillNutrition": "Fetch missing nutrition from source pages",
  "cmd.stopNutrition": "Stop fetching nutrition",
  "cmd.rebuildIngredientIndex": "Rebuild ingredient search index",

  // Context menu items (file explorer & pane menu)
  "menu.importFolder": "Import recipes from folder",
  "menu.importAsRecipe": "Import as recipe",
  "menu.exportJsonLd": "Export recipe as JSON-LD",
  "menu.exportCooklang": "Export recipe as Cooklang",
  "menu.exportPdf": "Export recipe as PDF",
  "menu.makeMarkdownCopy": "Make a markdown copy",

  // Settings tab
  "settings.language.name": "Interface language",
  "settings.language.desc":
    "Language used for Recipe Vault's menus, gallery, modals, and buttons. Reload Obsidian to update command palette names.",
  "settings.mobileLayout.name": "Recipe layout on small screens",
  "settings.mobileLayout.desc":
    "Classic is the recipe as one scrolling page. Kitchen splits it into Ingredients and Steps tabs, with bigger rows to tap and a bar at the bottom for adding to your list. Kitchen is used on phones and tablets, and on desktop when a recipe's pane is narrower than about 640px. On a wide pane the ingredients always sit in a column beside the steps.",
  "settings.mobileLayout.classic": "Classic",
  "settings.mobileLayout.kitchen": "Kitchen",
  "settings.showNutrition.name": "Show nutrition",
  "settings.showNutrition.desc":
    "Calories, protein, carbs and fat for each serving, under At a Glance. New imports get them from the recipe page, and Fetch missing nutrition from source pages fills in recipes you already have. Off by default.",
  "settings.showCookButton.name": "Show Cook button",
  "settings.showCookButton.desc":
    "The Cook button on a recipe, which opens cook mode. Turn it off to hide it. The Start cook mode command still works.",
  "settings.collapseProperties.name": "Collapse properties on recipes",
  "settings.collapseProperties.desc":
    "Fold a recipe's properties away when you open it, so the recipe comes first. Click Properties to open them. They fold again the next time you open the recipe.",
  "settings.folder.name": "Recipe save folder",
  "settings.folder.desc":
    "Default recipe import location. If empty, recipe will be imported in the Vault root.",
  "settings.folder.placeholder": "Recipes",
  "settings.recipeFormat.name": "Save new recipes as",
  "settings.recipeFormat.desc":
    "Markdown notes use the recipe template below. Cooklang saves a .cook file, with its photo in the image folder below, or next to the file if that's blank. Recipes you already have stay as they are, and the gallery shows both.",
  "settings.recipeFormat.markdown": "Markdown note",
  "settings.recipeFormat.cooklang": "Cooklang file",
  "settings.saveInActiveFile.name": "Save in currently opened file",
  "settings.saveInActiveFile.desc":
    "Imports the recipe into an active document. if no active document, the above save folder setting will apply.",
  "settings.saveImg.name": "Save images",
  "settings.saveImg.descPrefix":
    "Save images imported by recipes. If empty, will follow: Files and links > new attachment location. See ",
  "settings.saveImg.descSuffix": " for more info.",
  "settings.saveImg.placeholder": "Recipes/images",
  "settings.saveImgSubdir.name": "Save images in subdirectories",
  "settings.saveImgSubdir.desc":
    "Create a subdirectory for each recipe to store images. A parent directory needs to be set above.",
  "settings.templateFile.name": "Template file",
  "settings.templateFile.descPrefix":
    "A note in your vault to use as the template for new recipes. Leave it blank to use the template below. Create makes one from the template below. Keep it outside your recipe folder. See ",
  "settings.templateFile.descSuffix": " for more info.",
  "settings.templateFile.placeholder": "Templates/Recipe.md",
  "settings.templateFile.create": "Create",
  "settings.recipeTemplate.name": "Recipe template",
  "settings.recipeTemplate.descPrefix":
    "The template for new recipes when no template file is set. See ",
  "settings.recipeTemplate.descSuffix": " for more info.",
  "settings.recipeTemplate.reset": "Reset to default",
  "settings.photoProperty.name": "Photo property",
  "settings.photoProperty.desc":
    "The front matter property that holds a recipe's photo. Match what your template writes, so new notes don't get a second photo property. Blank means photo. Notes that only have photo still show their photo.",
  "settings.decodeEntities.name": "Decode entities",
  "settings.decodeEntities.desc":
    "We decode entities in the recipe to make it more readable in edit mode. If you don't want this, just turn it off here!",
  "settings.proxyFallback.name": "Proxy fallback for blocked imports",
  "settings.proxyFallback.desc":
    "If a recipe page blocks the import (e.g. a 403 from bot protection, most common on mobile), retry through public read proxies (jina.ai, then allorigins.win), with a few attempts each. This sends the recipe URL to a third-party service. Off by default.",
  "settings.shoppingListFile.name": "Shopping list file",
  "settings.shoppingListFile.desc":
    "Path to the file where checked ingredients are sent when using 'Add checked ingredients to shopping list'. Include a folder path to auto-create it (eg: Lists/Shopping List.md). Will be created if it doesn't exist.",
  "settings.shoppingListFile.placeholder": "eg: Shopping List.md",
  "settings.galleryFolder.name": "Recipe gallery folder",
  "settings.galleryFolder.desc":
    "Folder to display in the Recipe Gallery panel, including its subfolders. Leave blank to follow the Recipe save folder above (recommended). Set a folder only if you want the gallery to browse somewhere other than where recipes are saved.",
  "settings.galleryFolder.placeholder": "Follows save folder",
  "settings.aiFeatures.name": "AI features",
  "settings.aiFeatures.desc":
    "Ask AI on recipe notes and Add recipe from photo. Turn this off to hide both, along with the AI settings below.",
  "settings.openRouterKey.name": "OpenRouter API key",
  "settings.openRouterKey.desc":
    "Used for Ask AI recipe edits and Add recipe from photo. Stored in this vault config as plain text.",
  "settings.openRouterKey.placeholder": "Starts with sk-or-v1-",
  "settings.aiModel.name": "AI model ID",
  "settings.aiModel.desc":
    "Choose a default OpenRouter model for Ask AI. Prices are rough relative tiers.",
  "settings.aiModel.other": "Other (custom)",
  "settings.aiCustomModel.name": "Custom AI model ID",
  "settings.aiCustomModel.desc":
    "Used when 'Other (custom)' is selected above. Format: provider/model.",
  "settings.aiCustomModel.placeholder": "Provider/model",
  "settings.aiTimeout.name": "AI request timeout (ms)",
  "settings.aiTimeout.desc":
    "Maximum wait time for Ask AI requests before timing out.",
  "settings.aiSystemPrompt.name": "Custom AI system prompt",
  "settings.aiSystemPrompt.desc":
    "Override the default AI instructions sent with every request. Leave blank to use the built-in default.",
  "settings.aiSystemPrompt.placeholder":
    "Always suggest substitutions that are dairy-free.",
  "settings.fillerWords.name": "Remove filler words from titles",
  "settings.fillerWords.desc":
    'Strip words like "easy" and "best" from imported recipe titles. The list matches the recipe\'s language.',
  "settings.keptFillerWords.name": "Filler words to keep",
  "settings.keptFillerWords.desc":
    "Built-in words to leave in titles. Separate with commas or new lines.",
  "settings.keptFillerWords.placeholder": "Classic, crispy",
  "settings.extraFillerWords.name": "Extra filler words",
  "settings.extraFillerWords.desc":
    "Your own words to remove from imported titles, in any language. Separate with commas or new lines.",
  "settings.extraFillerWords.placeholder": "Spicy, viral",
  "settings.filterVegan.name": "Filter vegan words",
  "settings.filterVegan.desc":
    "When cleaning imported recipe titles, remove vegan-related words.",
  "settings.filterGlutenFree.name": "Filter gluten-free words",
  "settings.filterGlutenFree.desc":
    "When cleaning imported recipe titles, remove gluten-free-related words.",
  "settings.recipeLanguage.name": "Recipe language",
  "settings.recipeLanguage.desc":
    "Which word lists to use when a recipe page doesn't say what language it's in. Most pages do.",
  "settings.debug.name": "Debug mode",
  "settings.debug.desc":
    "Just adds some things to make dev life a little easier.",
  "settings.browse": "Browse",
  "settings.readme": "README",

  // Recipe note actions & layout
  "recipe.markAsMade": "Mark as made",
  "recipe.addToList": "Add to list",
  "recipe.addCheckedToShoppingList": "Add checked to shopping list",
  "recipe.addCountToList": "Add {count} to list",
  "recipe.addCountToShoppingList": "Add {count} to shopping list",
  "recipe.askAi": "Ask AI",
  "recipe.cook": "Cook",
  "recipe.cookMode": "Cook mode",
  "recipe.exportPdf": "Export PDF",
  "recipe.pdf": "PDF",
  "recipe.edit": "Edit",
  "recipe.read": "Read",
  "recipe.ingredients": "Ingredients",
  "recipe.steps": "Steps",
  "recipe.instructions": "Instructions",
  "recipe.cookware": "Cookware",
  "recipe.notes": "Notes",
  "recipe.atAGlance": "At a Glance",
  "recipe.mealType": "Meal type",
  "recipe.cuisine": "Cuisine",
  "recipe.servings": "Servings",
  "recipe.cookTime": "Cook time",
  "recipe.author": "Author",
  "recipe.source": "Source",
  "recipe.made": "Made",
  "recipe.madeCountOne": "1 time",
  "recipe.madeCountMany": "{count} times",
  "recipe.lastOn": ", last on {date}",
  "recipe.noStepsYet": "No steps yet. Edit the file to add some.",
  "recipe.pickedOfTotal": "{checked} of {total} picked",
  "recipe.sectionsAria": "Recipe sections",
  "recipe.scaleAria": "Scale recipe",
  "recipe.scaleDownAria": "Scale down",
  "recipe.scaleUpAria": "Scale up",
  "recipe.scaleResetAria": "{text}. Reset to as written",
  "recipe.serves": "Serves {amount}",
  "recipe.defaultTitle": "Recipe",

  // Nutrition
  "nutrition.title": "Nutrition",
  "nutrition.calUnit": "cal",
  "nutrition.calories": "Calories",
  "nutrition.protein": "Protein",
  "nutrition.carbs": "Carbs",
  "nutrition.fat": "Fat",
  "nutrition.fiber": "Fiber",
  "nutrition.sugar": "Sugar",
  "nutrition.sodium": "Sodium",
  "nutrition.short.protein": "P",
  "nutrition.short.carbs": "C",
  "nutrition.short.fat": "F",
  "nutrition.perServing": "Per serving",
  "nutrition.wholeRecipe": "Whole recipe",
  "nutrition.showForAria": "Show nutrition for",
  "nutrition.caloriesPerServing": "calories per serving",
  "nutrition.caloriesWholeRecipe": "calories for the whole recipe",
  "nutrition.perServingLower": "per serving",
  "nutrition.perServingWithDetail": "per serving · {detail}",
  "nutrition.fromHost": "From {host}",
  "nutrition.percentOfCalories": "% of calories",
  "nutrition.servingIs": "A serving is {size}.",
  "nutrition.unknownServings":
    "The recipe doesn't say how many it serves, so there's no telling how big a serving is.",
  "nutrition.wholeServingsNote":
    "All {amount} servings together, at the scale you're making it.",
  "nutrition.wholeYieldNote":
    "All {amount} together, at the scale you're making it.",
  "nutrition.servesLower": "serves {amount}",
  "nutrition.makesLower": "makes {amount}",
  "nutrition.servingNoteWithShare":
    "This recipe {yields}, so a serving is {share} of it.",
  "nutrition.servingNotePlain": "This recipe {yields}.",
  "nutrition.share.all": "all",
  "nutrition.share.half": "half",
  "nutrition.share.third": "a third",
  "nutrition.share.quarter": "a quarter",
  "nutrition.splitAria": "Calories from {breakdown}",

  // Cook mode modal
  "cook.closeAria": "Close cook mode",
  "cook.showAllIngredients": "Show all ingredients",
  "cook.hideIngredientsAria": "Hide ingredients",
  "cook.screenStaysOn": "Screen stays on",
  "cook.stepOfTotal": "Step {current} of {total}",
  "cook.forThisStep": "For this step",
  "cook.nextStepLabel": "Next · Step {next}",
  "cook.nextStepGroupLabel": "Next · Step {next} · {group}",
  "cook.lastStep": "Last step",
  "cook.back": "Back",
  "cook.nextStep": "Next step",
  "cook.done": "Done",
  "cook.markMadeTitle": "Mark as made?",
  "cook.markMadeMessage":
    "That was the last step of {title}. Count it as made today?",

  // Gallery & Cards
  "gallery.title": "Recipe gallery",
  "gallery.searchPlaceholder": "Search {count} recipes…",
  "gallery.sortAria": "Sort recipes",
  "gallery.orderAria": "Order",
  "gallery.orderByAria": "Order recipes by",
  "gallery.orderByTitle": "Order recipes within each section",
  "gallery.orderDefault": "Order",
  "gallery.orderPrefix": "Order: {label}",
  "gallery.reverseOrderTitle": "Reverse the order",
  "gallery.order.default": "Default",
  "gallery.order.created": "Date Added",
  "gallery.order.name": "Name",
  "gallery.order.cook_time": "Cook Time",
  "gallery.order.times_made": "Times Made",
  "gallery.dir.newest": "Newest first",
  "gallery.dir.oldest": "Oldest first",
  "gallery.dir.az": "A → Z",
  "gallery.dir.za": "Z → A",
  "gallery.dir.quickest": "Quickest first",
  "gallery.dir.longest": "Longest first",
  "gallery.dir.mostMade": "Most made first",
  "gallery.dir.leastMade": "Least made first",
  "gallery.sort.name": "Name",
  "gallery.sort.meal_type": "Meal Type",
  "gallery.sort.cook_time": "Cook Time",
  "gallery.sort.times_made": "Times Made",
  "gallery.sort.created": "Recently Added",
  "gallery.tags": "Tags",
  "gallery.findTagPlaceholder": "Find a tag…",
  "gallery.findNamespacePlaceholder": "Find a {namespace}…",
  "gallery.tagMatchModeAria": "Tag match mode",
  "gallery.matchAll": "Match all",
  "gallery.matchAny": "Match any",
  "gallery.matchAllTitle": "Show recipes with every selected tag",
  "gallery.matchAnyTitle": "Show recipes with at least one selected tag",
  "gallery.noTagsFound": "No tags found.",
  "gallery.otherTags": "Other",
  "gallery.removeFacetTitle": "Remove {facet}: {value}",
  "gallery.removeTagTitle": "Remove #{tag}",
  "gallery.allTags": "all tags",
  "gallery.anyTag": "any tag",
  "gallery.clear": "Clear",
  "gallery.selectedCount": "{count} selected",
  "gallery.compareRecipes": "Compare Recipes",
  "gallery.openInSplit": "Open in split",
  "gallery.noMatchSearchAndFilters":
    "No recipes match your search and filters.",
  "gallery.noMatchSearch": "No recipes match your search.",
  "gallery.noMatchFilters": "No recipes match your filters.",
  "gallery.noRecipesInFolder": "No recipes in {folder}.",
  "gallery.theGalleryFolder": "the gallery folder",
  "gallery.recipesElsewhere":
    'Your recipes are in {folder}. Set the "Recipe gallery folder" setting to that folder to see them here.',
  "gallery.noRecipesFound": "No recipes found.",
  "gallery.openRecipeAria": "Open {title}",

  // Gallery facet labels (translated display while keeping internal values stable)
  "facet.uncategorized": "Uncategorized",
  "facet.unknown": "Unknown",
  "facet.cookTime.under15": "Under 15 min",
  "facet.cookTime.15to30": "15–30 min",
  "facet.cookTime.30to60": "30–60 min",
  "facet.cookTime.1to2hr": "1–2 hr",
  "facet.cookTime.2plusHr": "2+ hr",
  "facet.timesMade.11plus": "11+ times",
  "facet.timesMade.4to10": "4–10 times",
  "facet.timesMade.1to3": "1–3 times",
  "facet.timesMade.never": "Never made",
  "month.0": "January",
  "month.1": "February",
  "month.2": "March",
  "month.3": "April",
  "month.4": "May",
  "month.5": "June",
  "month.6": "July",
  "month.7": "August",
  "month.8": "September",
  "month.9": "October",
  "month.10": "November",
  "month.11": "December",

  // Compare modal
  "compare.title": "Compare recipes",
  "compare.open": "Open →",

  // Confirm modal
  "confirm.cancel": "Cancel",

  // Load recipe modal
  "loadModal.prompt": "Paste the URL of your recipe",
  "loadModal.url": "URL",
  "loadModal.placeholder": "https://www.example.com/recipe",
  "loadModal.submit": "Get recipe",
  "loadModal.invalidUrl":
    "Paste a valid recipe URL starting with http:// or https://",

  // New recipe modal
  "newModal.prompt": "Enter a name for your new recipe",
  "newModal.name": "Recipe name",
  "newModal.placeholder": "Grandma's apple pie",
  "newModal.submit": "Create recipe",

  // Pick recipe file modal
  "pickFileModal.placeholder": "Pick a JSON-LD or Cooklang recipe file",

  // Photo recipe modal
  "photoModal.title": "Add recipe from photo",
  "photoModal.desc":
    "Photograph or choose one or more pages of a recipe. Multiple photos are treated as pages of a single recipe.",
  "photoModal.photos": "Recipe photos",
  "photoModal.addMore": "Add more…",
  "photoModal.choosePhotos": "Choose photos…",
  "photoModal.pageAlt": "Page {page}",
  "photoModal.removePageAria": "Remove page {page}",
  "photoModal.extract": "Extract recipe",
  "photoModal.prepareError":
    "Couldn't process {name}. If it's a HEIC photo, convert it to JPEG and try again.",
  "photoModal.readingNotice": "Reading recipe from photo…",
  "photoModal.importFailed": "Photo import failed: {error}",
  "photoModal.reviewTitle": "Review the recipe",
  "photoModal.reviewDesc":
    "Fix any misreads before saving. One ingredient or step per line.",
  "photoModal.name": "Name",
  "photoModal.ingredients": "Ingredients",
  "photoModal.onePerLine": "One per line.",
  "photoModal.instructions": "Instructions",
  "photoModal.oneStepPerLine": "One step per line.",
  "photoModal.totalTime": "Total time",
  "photoModal.yield": "Yield",
  "photoModal.back": "← Back",
  "photoModal.next": "Next →",
  "photoModal.validationError":
    "Add at least one ingredient and one step before continuing.",
  "photoModal.imageTitle": "Recipe image",
  "photoModal.attachPhoto": "Attach a photo",
  "photoModal.attachPhotoDesc":
    "The first captured photo is attached by default.",
  "photoModal.useCaptured": "Use the first captured photo",
  "photoModal.uploadDifferent": "Upload a different photo",
  "photoModal.noImage": "No image",
  "photoModal.recipePhotoAlt": "Recipe photo",
  "photoModal.foodPhoto": "Food photo",
  "photoModal.chooseImage": "Choose image…",
  "photoModal.save": "Save recipe",

  // Ask AI / Refine recipe modal
  "aiModal.title": "Ask AI about this recipe",
  "aiModal.desc":
    "Ask anything about this recipe. If a change would help, the AI will offer to update it.",
  "aiModal.placeholder": "Ask about this recipe…",
  "aiModal.sendAria": "Send",
  "aiModal.enterQuestion": "Enter a question for AI first.",
  "aiModal.noChanges": "No changes suggested.",
  "aiModal.recipeUpdated": "✓ Recipe updated.",
  "aiModal.updateRecipe": "✎ Update the recipe",
  "aiModal.notNow": "Not now",
  "aiModal.generatingEdits": "Generating recipe edits…",
  "aiModal.ingredientDiff": "Ingredient diff",
  "aiModal.instructionDiff": "Instruction diff",
  "aiModal.applying": "Applying…",
  "aiModal.applyEdits": "Apply edits",
  "aiModal.discard": "Discard",
  "aiModal.noChangesFound": "AI didn't find any recipe changes to make.",
  "aiModal.requestFailed": "AI request failed. Please try again.",
  "aiModal.missingApiKey":
    "Set your OpenRouter API key in Recipe Vault settings first.",
  "aiModal.missingSections":
    "Could not find Ingredients and Instructions sections in this note.",
  "aiModal.missingContent":
    "Recipe is missing ingredient or instruction content.",
  "aiModal.emptyIngredients": "Ingredients cannot be empty.",
  "aiModal.emptyInstructions": "Instructions cannot be empty.",
  "aiModal.appliedEdits": "Applied AI recipe edits.",
  "aiModal.timeout": "AI request timed out. Try again with a simpler prompt.",
  "aiModal.photoTimeout":
    "AI request timed out. Try again or use fewer photos.",
  "aiModal.invalidJson": "AI response was not valid JSON.",
  "aiModal.unreadablePhoto":
    "Couldn't read a recipe from that photo. Try a clearer, well-lit image.",
  "aiModal.noPhotoAdded":
    "Add at least one photo before extracting the recipe.",
  "aiModal.emptyResponse": "OpenRouter returned an empty response.",
  "aiModal.tooLong":
    "The recipe was too long for the model to finish. Try a model with a larger output limit, or split the recipe across fewer photos.",

  // PDF export modal & document
  "pdfModal.title": "Share recipe as PDF",
  "pdfModal.desc": "Generate a clean, shareable PDF document from this recipe.",
  "pdfModal.scaleInfo": "Scaled to {scale}",
  "pdfModal.includePhoto.name": "Include photo",
  "pdfModal.includePhoto.desc": "Embed the recipe image at the top of the PDF.",
  "pdfModal.includeNotes.name": "Include notes",
  "pdfModal.includeNotes.desc": "Include the recipe notes section at the end.",
  "pdfModal.includeNutrition.name": "Include nutrition",
  "pdfModal.includeNutrition.desc":
    "Include calories and macronutrients per serving.",
  "pdfModal.pageSize.name": "Page size",
  "pdfModal.pageSize.desc": "Paper format for the generated PDF.",
  "pdfModal.pageSize.a4": "A4",
  "pdfModal.pageSize.letter": "US Letter",
  "pdfModal.share": "Share PDF",
  "pdfModal.download": "Download PDF",
  "pdfModal.saveToVault": "Save to vault",
  "pdfModal.generating": "Generating PDF…",
  "pdfModal.savedNotice": "Saved PDF to {path}",
  "pdfModal.downloadedNotice": "Downloaded {filename}",
  "pdfModal.sharedNotice": "Shared {filename}",
  "pdfModal.exportFailed": "PDF export failed: {error}",
  "pdfModal.noContent":
    "{name} has no ingredients or instructions to export as PDF.",
  "pdf.pageOf": "Page {page} of {total}",
  "pdf.generatedBy": "Recipe Vault",
  "pdf.scaledNote": "Scaled {scale}",

  // General notices & errors
  "notice.shoppingListUpdated": "Shopping list updated ({detail}) → {file}",
  "notice.mergedCount": "{count} merged",
  "notice.addedCount": "{count} new",
  "notice.itemsCount": "{count} items",
  "notice.markedAsMade": "Marked as made!",
  "notice.missingTemplate":
    'Recipe Vault: couldn\'t find the template file "{path}". Using the template in settings instead.',
  "notice.templateCreateFailed":
    "Recipe Vault: couldn't create the template file.",
  "notice.templateCreated": "Created {path}. New recipes use it now.",
  "notice.noCheckedIngredients": "No checked ingredients found.",
  "notice.noStepsToCook": "This recipe has no steps to cook from.",
  "notice.noStepsFound": "No steps found in this recipe.",
  "notice.noActiveRecipe": "No active recipe file open.",
  "notice.openUrlListNote":
    "Open a note containing a list of recipe URLs first.",
  "notice.noUrlsFound":
    "No URLs found. Put one URL per line in the note (or select them).",
  "notice.batchStartOne": "Starting batch import of 1 recipe…",
  "notice.batchStartMany": "Starting batch import of {count} recipes…",
  "notice.batchProgress": "Importing {current} of {total}: {url}",
  "notice.batchImported": "{count} imported",
  "notice.batchFailed": "{count} failed",
  "notice.batchComplete": "Batch import complete: {summary}.",
  "notice.shoppingListNotFound": "Shopping list file not found.",
  "notice.noCheckedItems": "No checked items to clear.",
  "notice.clearedItemsOne": "Cleared 1 checked item from shopping list.",
  "notice.clearedItemsMany":
    "Cleared {count} checked items from shopping list.",
  "notice.noRecipesInGallery": "No recipes found in the gallery folder.",
  "notice.indexingIngredients": "Indexing ingredients for {count} recipes…",
  "notice.indexReady": "Ingredient search ready — indexed {count} recipes.",
  "notice.indexReadyCleaned":
    "Ingredient search ready — indexed {count} recipes, removed old frontmatter from {cleaned}.",
  "notice.alreadyFetchingNutrition": "Already fetching nutrition.",
  "notice.allNutritionDone":
    "Every recipe with a source link already has its nutrition and servings.",
  "notice.fetchNutritionTitle": "Fetch missing nutrition",
  "notice.fetchNutritionConfirm": "Fetch nutrition",
  "notice.fetchNutritionMessageOne":
    '1 recipe has a source link but no nutrition, servings or serving size. This loads each source page, one at a time, and adds what it finds to the frontmatter. Nothing that\'s already there changes. To stop partway, run "Stop fetching nutrition".',
  "notice.fetchNutritionMessageMany":
    '{count} recipes have a source link but no nutrition, servings or serving size. This loads each source page, one at a time, and adds what it finds to the frontmatter. Nothing that\'s already there changes. To stop partway, run "Stop fetching nutrition".',
  "notice.fetchingNutritionProgress":
    "Fetching nutrition {current} of {total}: {title}",
  "notice.nutritionStopped": "Stopped. ",
  "notice.nutritionUpdatedOne": "Updated 1 recipe",
  "notice.nutritionUpdatedMany": "Updated {count} recipes",
  "notice.nutritionMissingOne": "1 source page had nothing to add",
  "notice.nutritionMissingMany": "{count} source pages had nothing to add",
  "notice.nutritionFailed":
    "{count} couldn't be loaded (the console has which)",
  "notice.noRecipeData":
    "No recipe data was found on that page. Try another URL or import manually.",
  "notice.importFailed": "Recipe import failed: {error}",
  "notice.recipeCreated": 'Recipe "{name}" created.',
  "notice.recipeSaveFailed": "Recipe save failed: {error}",
  "notice.cooklangNoBody": "{name} has no ingredients or steps in it.",
  "notice.invalidJsonFile": "{name} isn't valid JSON.",
  "notice.noSchemaRecipe":
    'No schema.org Recipe found in {name}. It needs a node with "@type": "Recipe".',
  "notice.importedMultiple": "Imported {count} recipes from {name}.",
  "notice.formatImportFailed": "{format} import failed: {error}",
  "notice.folderImportRunning": "A folder import is already running.",
  "notice.theVault": "the vault",
  "notice.noImportableFiles": "No .json or .cook recipe files in {name}.",
  "notice.bulkImportTitle": "Import a lot of recipes?",
  "notice.bulkImportMessage":
    "{name} has {count} recipe files. Recipe Vault is meant for a personal collection, and the gallery gets slow with thousands of notes. You could import the folders you actually cook from instead.",
  "notice.bulkImportConfirm": "Import all {count}",
  "notice.folderImportProgress": "Importing recipes: {current} of {total}",
  "notice.folderImportedOne": "Imported 1 recipe",
  "notice.folderImportedMany": "Imported {count} recipes",
  "notice.folderSkipped": "skipped {count} already imported",
  "notice.folderFailedOne": "1 file failed (see {path})",
  "notice.folderFailedMany": "{count} files failed (see {path})",
  "notice.importErrorsHeader":
    "Recipe Vault couldn't import these files on {date}.",
  "notice.importErrorsHint":
    "Fix them and run the folder import again. Recipes that already imported are skipped.",
  "notice.exportNoCooklangContent":
    "{name} has no ingredients or steps to export.",
  "notice.exportNoMarkdownContent":
    "{name} has no Ingredients or Instructions section to export.",
  "notice.exportedTo": "Exported to {path}",
  "notice.exportFailed": "{format} export failed: {error}",
} as const;

export type TranslationKey = keyof typeof en;
export type TranslationMap = Record<TranslationKey, string>;
