import type { TranslationMap } from "./en";

/**
 * Brazilian Portuguese (`pt-BR`) translation for Recipe Vault.
 */
export const ptBR: TranslationMap = {
  // Language names / meta
  "lang.matchObsidian": "Seguir o Obsidian ({language})",

  // Ribbon & Commands
  "cmd.openGallery": "Abrir galeria de receitas",
  "cmd.importRecipe": "Importar receita",
  "cmd.addFromPhoto": "Adicionar receita por foto",
  "cmd.markMade": "Marcar receita como feita",
  "cmd.startCookMode": "Iniciar modo cozinha",
  "cmd.addToShoppingList": "Adicionar ingredientes marcados à lista de compras",
  "cmd.batchImport": "Importar receitas em lote de uma lista de URLs",
  "cmd.clearShoppingList": "Limpar itens marcados da lista de compras",
  "cmd.importFile": "Importar receita de arquivo JSON-LD ou Cooklang",
  "cmd.importFolder": "Importar receitas de uma pasta",
  "cmd.exportJsonLd": "Exportar receita como arquivo JSON-LD",
  "cmd.exportCooklang": "Exportar receita como arquivo Cooklang",
  "cmd.exportPdf": "Exportar receita como PDF",
  "cmd.newRecipeStub": "Adicionar receita (manual)",
  "cmd.backfillNutrition":
    "Buscar informações nutricionais faltantes nas páginas de origem",
  "cmd.stopNutrition": "Parar busca nutricional",
  "cmd.rebuildIngredientIndex": "Reconstruir índice de busca de ingredientes",

  // Context menu items (file explorer & pane menu)
  "menu.importFolder": "Importar receitas da pasta",
  "menu.importAsRecipe": "Importar como receita",
  "menu.exportJsonLd": "Exportar receita como JSON-LD",
  "menu.exportCooklang": "Exportar receita como Cooklang",
  "menu.exportPdf": "Exportar receita como PDF",
  "menu.makeMarkdownCopy": "Criar cópia em Markdown",

  // Settings tab
  "settings.language.name": "Idioma da interface",
  "settings.language.desc":
    "Idioma usado nos menus, galeria, janelas e botões do Recipe Vault. Recarregue o Obsidian para atualizar os nomes na paleta de comandos.",
  "settings.mobileLayout.name": "Layout da receita em telas pequenas",
  "settings.mobileLayout.desc":
    "Clássico exibe a receita como uma única página rolável. Cozinha divide em abas de Ingredientes e Passos, com linhas maiores para tocar e uma barra inferior para adicionar à lista. Cozinha é usado em celulares e tablets, e no desktop quando o painel for mais estreito que 640px. Em painéis largos, os ingredientes sempre ficam em uma coluna ao lado dos passos.",
  "settings.mobileLayout.classic": "Clássico",
  "settings.mobileLayout.kitchen": "Cozinha",
  "settings.showNutrition.name": "Mostrar informações nutricionais",
  "settings.showNutrition.desc":
    "Calorias, proteínas, carboidratos e gorduras por porção, abaixo de Visão geral. Novas importações buscam esses dados da página da receita, e o comando de busca nutricional preenche receitas existentes. Desativado por padrão.",
  "settings.showCookButton.name": "Mostrar botão Cozinhar",
  "settings.showCookButton.desc":
    "Exibe o botão Cozinhar na receita para abrir o modo cozinha. Desative para ocultá-lo. O comando Iniciar modo cozinha continua funcionando.",
  "settings.collapseProperties.name": "Recolher propriedades nas receitas",
  "settings.collapseProperties.desc":
    "Recolhe o painel de propriedades ao abrir uma receita para destacá-la primeiro. Clique em Propriedades para expandir. Elas recolhem novamente na próxima abertura.",
  "settings.folder.name": "Pasta de receitas",
  "settings.folder.desc":
    "Local padrão para importar receitas. Se vazio, serão salvas na raiz do cofre.",
  "settings.folder.placeholder": "Receitas",
  "settings.recipeFormat.name": "Salvar novas receitas como",
  "settings.recipeFormat.desc":
    "Notas Markdown usam o modelo de receita abaixo. Cooklang salva um arquivo .cook, com a foto na pasta de imagens abaixo ou ao lado do arquivo se estiver em branco. Receitas existentes permanecem como estão, e a galeria exibe ambos.",
  "settings.recipeFormat.markdown": "Nota Markdown",
  "settings.recipeFormat.cooklang": "Arquivo Cooklang",
  "settings.saveInActiveFile.name": "Salvar no arquivo aberto atual",
  "settings.saveInActiveFile.desc":
    "Importa a receita no documento ativo. Se não houver documento ativo, a pasta de receitas acima será usada.",
  "settings.saveImg.name": "Salvar imagens",
  "settings.saveImg.descPrefix":
    "Salva imagens importadas pelas receitas. Se vazio, seguirá: Arquivos e links > local padrão de anexos. Veja o ",
  "settings.saveImg.descSuffix": " para mais informações.",
  "settings.saveImg.placeholder": "Receitas/imagens",
  "settings.saveImgSubdir.name": "Salvar imagens em subpastas",
  "settings.saveImgSubdir.desc":
    "Cria uma subpasta para cada receita armazenar suas imagens. É necessário definir uma pasta pai acima.",
  "settings.templateFile.name": "Arquivo de modelo",
  "settings.templateFile.descPrefix":
    "Uma nota do seu cofre usada como modelo para novas receitas. Deixe em branco para usar o modelo abaixo. Criar gera um arquivo a partir do modelo abaixo. Mantenha-o fora da pasta de receitas. Veja o ",
  "settings.templateFile.descSuffix": " para mais informações.",
  "settings.templateFile.placeholder": "Modelos/Receita.md",
  "settings.templateFile.create": "Criar",
  "settings.recipeTemplate.name": "Modelo de receita",
  "settings.recipeTemplate.descPrefix":
    "O modelo para novas receitas quando nenhum arquivo de modelo estiver definido. Veja o ",
  "settings.recipeTemplate.descSuffix": " para mais informações.",
  "settings.recipeTemplate.reset": "Restaurar padrão",
  "settings.photoProperty.name": "Propriedade da foto",
  "settings.photoProperty.desc":
    "A propriedade no frontmatter que armazena a foto da receita. Use o mesmo nome do seu modelo para evitar duplicidade. Em branco usa photo. Notas com apenas photo continuam exibindo a imagem.",
  "settings.decodeEntities.name": "Decodificar entidades HTML",
  "settings.decodeEntities.desc":
    "Decodifica entidades HTML na receita para deixá-la mais legível no modo de edição. Se não quiser isso, desative aqui.",
  "settings.proxyFallback.name":
    "Usar proxy reserva para importações bloqueadas",
  "settings.proxyFallback.desc":
    "Se uma página bloquear a importação (ex.: erro 403 contra bots, comum no celular), tenta novamente usando proxies públicos de leitura (jina.ai e depois allorigins.win). Isso envia a URL da receita a um serviço de terceiros. Desativado por padrão.",
  "settings.shoppingListFile.name": "Arquivo da lista de compras",
  "settings.shoppingListFile.desc":
    "Caminho do arquivo onde os ingredientes marcados são enviados. Inclua uma pasta para criá-la automaticamente (ex.: Listas/Lista de Compras.md). Será criado se não existir.",
  "settings.shoppingListFile.placeholder": "ex.: Lista de Compras.md",
  "settings.galleryFolder.name": "Pasta da galeria de receitas",
  "settings.galleryFolder.desc":
    "Pasta exibida no painel Galeria de receitas, incluindo subpastas. Deixe em branco para seguir a pasta de receitas acima (recomendado).",
  "settings.galleryFolder.placeholder": "Segue a pasta de receitas",
  "settings.aiFeatures.name": "Recursos de IA",
  "settings.aiFeatures.desc":
    "Perguntar à IA nas notas de receita e Adicionar receita por foto. Desative para ocultar ambos e as configurações de IA abaixo.",
  "settings.openRouterKey.name": "Chave de API do OpenRouter",
  "settings.openRouterKey.desc":
    "Usada para Perguntar à IA e Adicionar receita por foto. Armazenada em texto puro nas configurações deste cofre.",
  "settings.openRouterKey.placeholder": "Começa com sk-or-v1-",
  "settings.aiModel.name": "Modelo de IA",
  "settings.aiModel.desc":
    "Escolha um modelo padrão do OpenRouter para Perguntar à IA. Os preços são faixas relativas aproximadas.",
  "settings.aiModel.other": "Outro (personalizado)",
  "settings.aiCustomModel.name": "ID do modelo de IA personalizado",
  "settings.aiCustomModel.desc":
    "Usado quando 'Outro (personalizado)' estiver selecionado acima. Formato: provedor/modelo.",
  "settings.aiCustomModel.placeholder": "provedor/modelo",
  "settings.aiTimeout.name": "Tempo limite da requisição de IA (ms)",
  "settings.aiTimeout.desc":
    "Tempo máximo de espera para requisições de Perguntar à IA antes de expirar.",
  "settings.aiSystemPrompt.name": "Prompt de sistema personalizado para IA",
  "settings.aiSystemPrompt.desc":
    "Substitui as instruções padrão enviadas em cada requisição à IA. Deixe em branco para usar o padrão.",
  "settings.aiSystemPrompt.placeholder":
    "Sempre sugira substituições sem lactose.",
  "settings.fillerWords.name": "Remover palavras de preenchimento dos títulos",
  "settings.fillerWords.desc":
    'Remove palavras como "fácil" e "melhor" de títulos importados. A lista acompanha o idioma da receita.',
  "settings.keptFillerWords.name": "Palavras de preenchimento a manter",
  "settings.keptFillerWords.desc":
    "Palavras da lista integrada que devem permanecer nos títulos. Separe com vírgulas ou quebras de linha.",
  "settings.keptFillerWords.placeholder": "Clássico, crocante",
  "settings.extraFillerWords.name": "Palavras de preenchimento extras",
  "settings.extraFillerWords.desc":
    "Suas próprias palavras para remover de títulos importados, em qualquer idioma. Separe com vírgulas ou quebras de linha.",
  "settings.extraFillerWords.placeholder": "Picante, viral",
  "settings.filterVegan.name": "Filtrar palavras veganas",
  "settings.filterVegan.desc":
    "Ao limpar títulos de receitas importadas, remove palavras relacionadas a vegano/vegetariano.",
  "settings.filterGlutenFree.name": "Filtrar palavras sem glúten",
  "settings.filterGlutenFree.desc":
    "Ao limpar títulos de receitas importadas, remove palavras relacionadas a sem glúten.",
  "settings.recipeLanguage.name": "Idioma das receitas",
  "settings.recipeLanguage.desc":
    "Qual lista de palavras usar quando a página da receita não informar seu idioma. A maioria informa.",
  "settings.debug.name": "Modo de depuração",
  "settings.debug.desc":
    "Adiciona logs extras para facilitar o desenvolvimento.",
  "settings.browse": "Procurar",
  "settings.readme": "README",

  // Recipe note actions & layout
  "recipe.markAsMade": "Marcar como feita",
  "recipe.addToList": "Adicionar à lista",
  "recipe.addCheckedToShoppingList": "Adicionar marcados à lista",
  "recipe.addCountToList": "Adicionar {count} à lista",
  "recipe.addCountToShoppingList": "Adicionar {count} à lista de compras",
  "recipe.askAi": "Perguntar à IA",
  "recipe.cook": "Cozinhar",
  "recipe.cookMode": "Modo cozinha",
  "recipe.exportPdf": "Exportar PDF",
  "recipe.pdf": "PDF",
  "recipe.edit": "Editar",
  "recipe.read": "Ler",
  "recipe.ingredients": "Ingredientes",
  "recipe.steps": "Passos",
  "recipe.instructions": "Modo de preparo",
  "recipe.cookware": "Utensílios",
  "recipe.notes": "Notas",
  "recipe.atAGlance": "Visão geral",
  "recipe.mealType": "Tipo de refeição",
  "recipe.cuisine": "Culinária",
  "recipe.servings": "Porções",
  "recipe.cookTime": "Tempo de preparo",
  "recipe.author": "Autor",
  "recipe.source": "Fonte",
  "recipe.made": "Feita",
  "recipe.madeCountOne": "1 vez",
  "recipe.madeCountMany": "{count} vezes",
  "recipe.lastOn": ", última em {date}",
  "recipe.noStepsYet": "Nenhum passo ainda. Edite o arquivo para adicionar.",
  "recipe.pickedOfTotal": "{checked} de {total} marcados",
  "recipe.sectionsAria": "Seções da receita",
  "recipe.scaleAria": "Ajustar porções da receita",
  "recipe.scaleDownAria": "Diminuir porções",
  "recipe.scaleUpAria": "Aumentar porções",
  "recipe.scaleResetAria": "{text}. Restaurar original",
  "recipe.serves": "Serve {amount}",
  "recipe.defaultTitle": "Receita",

  // Nutrition
  "nutrition.title": "Nutrição",
  "nutrition.calUnit": "kcal",
  "nutrition.calories": "Calorias",
  "nutrition.protein": "Proteínas",
  "nutrition.carbs": "Carboidratos",
  "nutrition.fat": "Gorduras",
  "nutrition.fiber": "Fibras",
  "nutrition.sugar": "Açúcares",
  "nutrition.sodium": "Sódio",
  "nutrition.short.protein": "P",
  "nutrition.short.carbs": "C",
  "nutrition.short.fat": "G",
  "nutrition.perServing": "Por porção",
  "nutrition.wholeRecipe": "Receita inteira",
  "nutrition.showForAria": "Mostrar nutrição para",
  "nutrition.caloriesPerServing": "calorias por porção",
  "nutrition.caloriesWholeRecipe": "calorias na receita inteira",
  "nutrition.perServingLower": "por porção",
  "nutrition.perServingWithDetail": "por porção · {detail}",
  "nutrition.fromHost": "De {host}",
  "nutrition.percentOfCalories": "% das calorias",
  "nutrition.servingIs": "Uma porção equivale a {size}.",
  "nutrition.unknownServings":
    "A receita não informa quantas porções rende, então não é possível saber o tamanho da porção.",
  "nutrition.wholeServingsNote":
    "Todas as {amount} porções juntas, na escala atual.",
  "nutrition.wholeYieldNote": "Tudo ({amount}) junto, na escala atual.",
  "nutrition.servesLower": "serve {amount}",
  "nutrition.makesLower": "rende {amount}",
  "nutrition.servingNoteWithShare":
    "Esta receita {yields}, então uma porção é {share} dela.",
  "nutrition.servingNotePlain": "Esta receita {yields}.",
  "nutrition.share.all": "tudo",
  "nutrition.share.half": "metade",
  "nutrition.share.third": "um terço",
  "nutrition.share.quarter": "um quarto",
  "nutrition.splitAria": "Calorias vindas de {breakdown}",

  // Cook mode modal
  "cook.closeAria": "Fechar modo cozinha",
  "cook.showAllIngredients": "Mostrar todos os ingredientes",
  "cook.hideIngredientsAria": "Ocultar ingredientes",
  "cook.screenStaysOn": "Tela sempre ativa",
  "cook.stepOfTotal": "Passo {current} de {total}",
  "cook.forThisStep": "Para este passo",
  "cook.nextStepLabel": "Próximo · Passo {next}",
  "cook.nextStepGroupLabel": "Próximo · Passo {next} · {group}",
  "cook.lastStep": "Último passo",
  "cook.back": "Voltar",
  "cook.nextStep": "Próximo passo",
  "cook.done": "Concluir",
  "cook.markMadeTitle": "Marcar como feita?",
  "cook.markMadeMessage":
    "Esse foi o último passo de {title}. Registrar como feita hoje?",

  // Gallery & Cards
  "gallery.title": "Galeria de receitas",
  "gallery.searchPlaceholder": "Buscar em {count} receitas…",
  "gallery.sortAria": "Agrupar receitas",
  "gallery.orderAria": "Ordenar",
  "gallery.orderByAria": "Ordenar receitas por",
  "gallery.orderByTitle": "Ordenar receitas dentro de cada seção",
  "gallery.orderDefault": "Ordenar",
  "gallery.orderPrefix": "Ordem: {label}",
  "gallery.reverseOrderTitle": "Inverter ordem",
  "gallery.order.default": "Padrão",
  "gallery.order.created": "Data de adição",
  "gallery.order.name": "Nome",
  "gallery.order.cook_time": "Tempo de preparo",
  "gallery.order.times_made": "Vezes feita",
  "gallery.dir.newest": "Mais recentes",
  "gallery.dir.oldest": "Mais antigas",
  "gallery.dir.az": "A → Z",
  "gallery.dir.za": "Z → A",
  "gallery.dir.quickest": "Mais rápidas",
  "gallery.dir.longest": "Mais demoradas",
  "gallery.dir.mostMade": "Mais feitas",
  "gallery.dir.leastMade": "Menos feitas",
  "gallery.sort.name": "Nome",
  "gallery.sort.meal_type": "Refeição",
  "gallery.sort.cook_time": "Tempo",
  "gallery.sort.times_made": "Vezes feita",
  "gallery.sort.created": "Recentes",
  "gallery.tags": "Tags",
  "gallery.findTagPlaceholder": "Buscar uma tag…",
  "gallery.findNamespacePlaceholder": "Buscar em {namespace}…",
  "gallery.tagMatchModeAria": "Modo de correspondência de tags",
  "gallery.matchAll": "Todas",
  "gallery.matchAny": "Qualquer",
  "gallery.matchAllTitle": "Mostrar receitas com todas as tags selecionadas",
  "gallery.matchAnyTitle":
    "Mostrar receitas com pelo menos uma tag selecionada",
  "gallery.noTagsFound": "Nenhuma tag encontrada.",
  "gallery.otherTags": "Outras",
  "gallery.removeFacetTitle": "Remover {facet}: {value}",
  "gallery.removeTagTitle": "Remover #{tag}",
  "gallery.allTags": "todas as tags",
  "gallery.anyTag": "qualquer tag",
  "gallery.clear": "Limpar",
  "gallery.selectedCount": "{count} selecionada(s)",
  "gallery.compareRecipes": "Comparar receitas",
  "gallery.openInSplit": "Abrir lado a lado",
  "gallery.noMatchSearchAndFilters":
    "Nenhuma receita corresponde à busca e aos filtros.",
  "gallery.noMatchSearch": "Nenhuma receita corresponde à sua busca.",
  "gallery.noMatchFilters": "Nenhuma receita corresponde aos seus filtros.",
  "gallery.noRecipesInFolder": "Nenhuma receita em {folder}.",
  "gallery.theGalleryFolder": "a pasta da galeria",
  "gallery.recipesElsewhere":
    'Suas receitas estão em {folder}. Defina a opção "Pasta da galeria de receitas" para essa pasta para vê-las aqui.',
  "gallery.noRecipesFound": "Nenhuma receita encontrada.",
  "gallery.openRecipeAria": "Abrir {title}",

  // Gallery facet labels
  "facet.uncategorized": "Sem categoria",
  "facet.unknown": "Desconhecido",
  "facet.cookTime.under15": "Menos de 15 min",
  "facet.cookTime.15to30": "15–30 min",
  "facet.cookTime.30to60": "30–60 min",
  "facet.cookTime.1to2hr": "1–2 h",
  "facet.cookTime.2plusHr": "2+ h",
  "facet.timesMade.11plus": "11+ vezes",
  "facet.timesMade.4to10": "4–10 vezes",
  "facet.timesMade.1to3": "1–3 vezes",
  "facet.timesMade.never": "Nunca feita",
  "month.0": "Janeiro",
  "month.1": "Fevereiro",
  "month.2": "Março",
  "month.3": "Abril",
  "month.4": "Maio",
  "month.5": "Junho",
  "month.6": "Julho",
  "month.7": "Agosto",
  "month.8": "Setembro",
  "month.9": "Outubro",
  "month.10": "Novembro",
  "month.11": "Dezembro",

  // Compare modal
  "compare.title": "Comparar receitas",
  "compare.open": "Abrir →",

  // Confirm modal
  "confirm.cancel": "Cancelar",

  // Load recipe modal
  "loadModal.prompt": "Cole a URL da sua receita",
  "loadModal.url": "URL",
  "loadModal.placeholder": "https://www.exemplo.com.br/receita",
  "loadModal.submit": "Importar receita",
  "loadModal.invalidUrl":
    "Cole uma URL válida começando com http:// ou https://",

  // New recipe modal
  "newModal.prompt": "Digite o nome da nova receita",
  "newModal.name": "Nome da receita",
  "newModal.placeholder": "Bolo de cenoura da vovó",
  "newModal.submit": "Criar receita",

  // Pick recipe file modal
  "pickFileModal.placeholder":
    "Escolha um arquivo de receita JSON-LD ou Cooklang",

  // Photo recipe modal
  "photoModal.title": "Adicionar receita por foto",
  "photoModal.desc":
    "Fotografe ou escolha uma ou mais páginas de uma receita. Várias fotos são tratadas como páginas de uma única receita.",
  "photoModal.photos": "Fotos da receita",
  "photoModal.addMore": "Adicionar mais…",
  "photoModal.choosePhotos": "Escolher fotos…",
  "photoModal.pageAlt": "Página {page}",
  "photoModal.removePageAria": "Remover página {page}",
  "photoModal.extract": "Extrair receita",
  "photoModal.prepareError":
    "Não foi possível processar {name}. Se for uma foto HEIC, converta para JPEG e tente novamente.",
  "photoModal.readingNotice": "Lendo receita da foto…",
  "photoModal.importFailed": "Falha ao importar foto: {error}",
  "photoModal.reviewTitle": "Revisar a receita",
  "photoModal.reviewDesc":
    "Corrija qualquer erro de leitura antes de salvar. Um ingrediente ou passo por linha.",
  "photoModal.name": "Nome",
  "photoModal.ingredients": "Ingredientes",
  "photoModal.onePerLine": "Um por linha.",
  "photoModal.instructions": "Modo de preparo",
  "photoModal.oneStepPerLine": "Um passo por linha.",
  "photoModal.totalTime": "Tempo total",
  "photoModal.yield": "Rendimento",
  "photoModal.back": "← Voltar",
  "photoModal.next": "Próximo →",
  "photoModal.validationError":
    "Adicione pelo menos um ingrediente e um passo antes de continuar.",
  "photoModal.imageTitle": "Imagem da receita",
  "photoModal.attachPhoto": "Anexar uma foto",
  "photoModal.attachPhotoDesc":
    "A primeira foto capturada é anexada por padrão.",
  "photoModal.useCaptured": "Usar a primeira foto capturada",
  "photoModal.uploadDifferent": "Enviar outra foto",
  "photoModal.noImage": "Sem imagem",
  "photoModal.recipePhotoAlt": "Foto da receita",
  "photoModal.foodPhoto": "Foto do prato",
  "photoModal.chooseImage": "Escolher imagem…",
  "photoModal.save": "Salvar receita",

  // Ask AI / Refine recipe modal
  "aiModal.title": "Perguntar à IA sobre esta receita",
  "aiModal.desc":
    "Pergunte qualquer coisa sobre esta receita. Se uma alteração ajudar, a IA vai oferecer atualizar a nota.",
  "aiModal.placeholder": "Pergunte sobre esta receita…",
  "aiModal.sendAria": "Enviar",
  "aiModal.enterQuestion": "Digite uma pergunta para a IA primeiro.",
  "aiModal.noChanges": "Nenhuma alteração sugerida.",
  "aiModal.recipeUpdated": "✓ Receita atualizada.",
  "aiModal.updateRecipe": "✎ Atualizar a receita",
  "aiModal.notNow": "Agora não",
  "aiModal.generatingEdits": "Gerando edições da receita…",
  "aiModal.ingredientDiff": "Diferenças nos ingredientes",
  "aiModal.instructionDiff": "Diferenças no modo de preparo",
  "aiModal.applying": "Aplicando…",
  "aiModal.applyEdits": "Aplicar edições",
  "aiModal.discard": "Descartar",
  "aiModal.noChangesFound":
    "A IA não encontrou alterações necessárias na receita.",
  "aiModal.requestFailed": "Falha na requisição à IA. Tente novamente.",
  "aiModal.missingApiKey":
    "Configure sua chave de API do OpenRouter nas configurações do Recipe Vault primeiro.",
  "aiModal.missingSections":
    "Não foi possível encontrar as seções de Ingredientes e Modo de preparo nesta nota.",
  "aiModal.missingContent":
    "A receita está sem ingredientes ou modo de preparo.",
  "aiModal.emptyIngredients": "Os ingredientes não podem ficar vazios.",
  "aiModal.emptyInstructions": "O modo de preparo não pode ficar vazio.",
  "aiModal.appliedEdits": "Edições da IA aplicadas à receita.",
  "aiModal.timeout":
    "A requisição à IA expirou. Tente novamente com um pedido mais simples.",
  "aiModal.photoTimeout":
    "A requisição à IA expirou. Tente novamente ou use menos fotos.",
  "aiModal.invalidJson": "A resposta da IA não era um JSON válido.",
  "aiModal.unreadablePhoto":
    "Não foi possível ler uma receita nessa foto. Tente uma imagem mais nítida e bem iluminada.",
  "aiModal.noPhotoAdded":
    "Adicione pelo menos uma foto antes de extrair a receita.",
  "aiModal.emptyResponse": "O OpenRouter retornou uma resposta vazia.",
  "aiModal.tooLong":
    "A receita era longa demais para o modelo concluir. Tente um modelo com limite maior ou divida em menos fotos.",

  // PDF export modal & document
  "pdfModal.title": "Compartilhar receita em PDF",
  "pdfModal.desc":
    "Gere um documento PDF limpo e pronto para compartilhar a partir desta receita.",
  "pdfModal.scaleInfo": "Ajustada para {scale}",
  "pdfModal.includePhoto.name": "Incluir foto",
  "pdfModal.includePhoto.desc": "Adiciona a imagem da receita no topo do PDF.",
  "pdfModal.includeNotes.name": "Incluir notas",
  "pdfModal.includeNotes.desc": "Inclui a seção de notas ao final da receita.",
  "pdfModal.includeNutrition.name": "Incluir informações nutricionais",
  "pdfModal.includeNutrition.desc":
    "Inclui calorias e macronutrientes por porção.",
  "pdfModal.pageSize.name": "Tamanho da página",
  "pdfModal.pageSize.desc": "Formato do papel para o PDF gerado.",
  "pdfModal.pageSize.a4": "A4",
  "pdfModal.pageSize.letter": "Carta (US Letter)",
  "pdfModal.share": "Compartilhar PDF",
  "pdfModal.download": "Baixar PDF",
  "pdfModal.saveToVault": "Salvar no cofre",
  "pdfModal.generating": "Gerando PDF…",
  "pdfModal.savedNotice": "PDF salvo em {path}",
  "pdfModal.downloadedNotice": "{filename} baixado",
  "pdfModal.sharedNotice": "{filename} compartilhado",
  "pdfModal.exportFailed": "Falha ao exportar PDF: {error}",
  "pdfModal.noContent":
    "{name} não possui ingredientes ou modo de preparo para exportar em PDF.",
  "pdf.pageOf": "Página {page} de {total}",
  "pdf.generatedBy": "Recipe Vault",
  "pdf.scaledNote": "Escala {scale}",

  // General notices & errors
  "notice.shoppingListUpdated":
    "Lista de compras atualizada ({detail}) → {file}",
  "notice.mergedCount": "{count} combinados",
  "notice.addedCount": "{count} novos",
  "notice.itemsCount": "{count} itens",
  "notice.markedAsMade": "Marcada como feita!",
  "notice.missingTemplate":
    'Recipe Vault: não foi possível encontrar o arquivo de modelo "{path}". Usando o modelo das configurações.',
  "notice.templateCreateFailed":
    "Recipe Vault: não foi possível criar o arquivo de modelo.",
  "notice.templateCreated": "Criado {path}. Novas receitas usarão este modelo.",
  "notice.noCheckedIngredients": "Nenhum ingrediente marcado encontrado.",
  "notice.noStepsToCook": "Esta receita não tem passos para o modo cozinha.",
  "notice.noStepsFound": "Nenhum passo encontrado nesta receita.",
  "notice.noActiveRecipe": "Nenhum arquivo de receita ativo aberto.",
  "notice.openUrlListNote":
    "Abra primeiro uma nota contendo uma lista de URLs de receitas.",
  "notice.noUrlsFound":
    "Nenhuma URL encontrada. Coloque uma URL por linha na nota (ou selecione-as).",
  "notice.batchStartOne": "Iniciando importação em lote de 1 receita…",
  "notice.batchStartMany": "Iniciando importação em lote de {count} receitas…",
  "notice.batchProgress": "Importando {current} de {total}: {url}",
  "notice.batchImported": "{count} importadas",
  "notice.batchFailed": "{count} falharam",
  "notice.batchComplete": "Importação em lote concluída: {summary}.",
  "notice.shoppingListNotFound": "Arquivo da lista de compras não encontrado.",
  "notice.noCheckedItems": "Nenhum item marcado para limpar.",
  "notice.clearedItemsOne": "1 item marcado removido da lista de compras.",
  "notice.clearedItemsMany":
    "{count} itens marcados removidos da lista de compras.",
  "notice.noRecipesInGallery":
    "Nenhuma receita encontrada na pasta da galeria.",
  "notice.indexingIngredients": "Indexando ingredientes de {count} receitas…",
  "notice.indexReady":
    "Busca de ingredientes pronta — {count} receitas indexadas.",
  "notice.indexReadyCleaned":
    "Busca de ingredientes pronta — {count} receitas indexadas, frontmatter antigo removido de {cleaned}.",
  "notice.alreadyFetchingNutrition":
    "A busca nutricional já está em andamento.",
  "notice.allNutritionDone":
    "Todas as receitas com link de origem já possuem nutrição e porções.",
  "notice.fetchNutritionTitle": "Buscar informações nutricionais faltantes",
  "notice.fetchNutritionConfirm": "Buscar nutrição",
  "notice.fetchNutritionMessageOne":
    '1 receita tem link de origem mas está sem nutrição, porções ou tamanho da porção. Isso carrega cada página de origem, uma por vez, e adiciona o que encontrar ao frontmatter sem alterar o que já existe. Para parar no meio, execute "Parar busca nutricional".',
  "notice.fetchNutritionMessageMany":
    '{count} receitas têm link de origem mas estão sem nutrição, porções ou tamanho da porção. Isso carrega cada página de origem, uma por vez, e adiciona o que encontrar ao frontmatter sem alterar o que já existe. Para parar no meio, execute "Parar busca nutricional".',
  "notice.fetchingNutritionProgress":
    "Buscando nutrição {current} de {total}: {title}",
  "notice.nutritionStopped": "Interrompido. ",
  "notice.nutritionUpdatedOne": "1 receita atualizada",
  "notice.nutritionUpdatedMany": "{count} receitas atualizadas",
  "notice.nutritionMissingOne": "1 página de origem não tinha nada a adicionar",
  "notice.nutritionMissingMany":
    "{count} páginas de origem não tinham nada a adicionar",
  "notice.nutritionFailed":
    "{count} não puderam ser carregadas (veja quais no console)",
  "notice.noRecipeData":
    "Nenhum dado de receita foi encontrado nessa página. Tente outra URL ou importe manualmente.",
  "notice.importFailed": "Falha ao importar receita: {error}",
  "notice.recipeCreated": 'Receita "{name}" criada.',
  "notice.recipeSaveFailed": "Falha ao salvar receita: {error}",
  "notice.cooklangNoBody": "{name} não tem ingredientes nem passos.",
  "notice.invalidJsonFile": "{name} não é um JSON válido.",
  "notice.noSchemaRecipe":
    'Nenhuma receita schema.org encontrada em {name}. É necessário um item com "@type": "Recipe".',
  "notice.importedMultiple": "{count} receitas importadas de {name}.",
  "notice.formatImportFailed": "Falha ao importar {format}: {error}",
  "notice.folderImportRunning": "Uma importação de pasta já está em andamento.",
  "notice.theVault": "o cofre",
  "notice.noImportableFiles":
    "Nenhum arquivo de receita .json ou .cook em {name}.",
  "notice.bulkImportTitle": "Importar muitas receitas?",
  "notice.bulkImportMessage":
    "{name} tem {count} arquivos de receita. O Recipe Vault foi feito para coleções pessoais e a galeria pode ficar lenta com milhares de notas. Você pode importar apenas as pastas que realmente cozinha.",
  "notice.bulkImportConfirm": "Importar todas as {count}",
  "notice.folderImportProgress": "Importando receitas: {current} de {total}",
  "notice.folderImportedOne": "1 receita importada",
  "notice.folderImportedMany": "{count} receitas importadas",
  "notice.folderSkipped": "{count} já importadas ignoradas",
  "notice.folderFailedOne": "1 arquivo falhou (veja {path})",
  "notice.folderFailedMany": "{count} arquivos falharam (veja {path})",
  "notice.importErrorsHeader":
    "O Recipe Vault não conseguiu importar estes arquivos em {date}.",
  "notice.importErrorsHint":
    "Corrija-os e execute a importação da pasta novamente. Receitas já importadas serão ignoradas.",
  "notice.exportNoCooklangContent":
    "{name} não tem ingredientes nem passos para exportar.",
  "notice.exportNoMarkdownContent":
    "{name} não tem seção de Ingredientes ou Modo de preparo para exportar.",
  "notice.exportedTo": "Exportado para {path}",
  "notice.exportFailed": "Falha ao exportar {format}: {error}",
};
