// Catalogue de plats et recettes intégré à l'app. Valeurs nutritionnelles pour UNE portion.
// time = minutes au total ; level = 1 (très facile), 2 (facile), 3 (un peu technique).
export const CATEGORIES = ['Petit-déjeuner', 'Plat', 'Encas', 'Dessert'];
export const LEVELS = { 1: 'Très facile', 2: 'Facile', 3: 'Plus technique' };

export const RECIPES = [
  {
    id: 'porridge-banane', name: 'Porridge banane et beurre de cacahuète', emoji: '🥣', cat: 'Petit-déjeuner',
    time: 8, level: 1, kcal: 480, protein: 17, carbs: 68, fat: 16, tags: ['végé'],
    ingredients: ['60 g de flocons d\'avoine', '250 mL de lait demi-écrémé', '1 banane', '1 c. à soupe de beurre de cacahuète', '1 pincée de cannelle'],
    steps: ['Fais chauffer l\'avoine et le lait 4 à 5 minutes en remuant.', 'Coupe la banane en rondelles.', 'Verse dans un bol, ajoute la banane, le beurre de cacahuète et la cannelle.']
  },
  {
    id: 'oeufs-brouilles', name: 'Œufs brouillés sur pain complet', emoji: '🍳', cat: 'Petit-déjeuner',
    time: 10, level: 1, kcal: 420, protein: 24, carbs: 32, fat: 21, tags: ['végé', 'protéiné'],
    ingredients: ['3 œufs', '2 tranches de pain complet', '5 g de beurre', 'Ciboulette, sel, poivre'],
    steps: ['Bats les œufs avec sel et poivre.', 'Fais fondre le beurre à feu doux, verse les œufs et remue sans arrêt 3 minutes.', 'Sers sur le pain grillé avec la ciboulette.']
  },
  {
    id: 'skyr-fruits', name: 'Bol de skyr, fruits rouges et granola', emoji: '🫐', cat: 'Petit-déjeuner',
    time: 3, level: 1, kcal: 330, protein: 25, carbs: 42, fat: 6, tags: ['végé', 'protéiné', 'sans cuisson'],
    ingredients: ['200 g de skyr nature', '100 g de fruits rouges', '30 g de granola', '1 c. à café de miel'],
    steps: ['Verse le skyr dans un bol.', 'Ajoute les fruits rouges, le granola et le miel.']
  },
  {
    id: 'pancakes-proteines', name: 'Pancakes avoine et blanc d\'œuf', emoji: '🥞', cat: 'Petit-déjeuner',
    time: 15, level: 2, kcal: 390, protein: 28, carbs: 50, fat: 8, tags: ['végé', 'protéiné'],
    ingredients: ['50 g de flocons d\'avoine mixés', '3 blancs d\'œufs', '1 banane écrasée', '1/2 sachet de levure', '1 c. à café d\'huile'],
    steps: ['Mélange tous les ingrédients jusqu\'à obtenir une pâte lisse.', 'Huile légèrement une poêle chaude.', 'Cuis de petits pancakes 1 à 2 minutes de chaque côté.']
  },
  {
    id: 'tartine-avocat', name: 'Tartine avocat et œuf poché', emoji: '🥑', cat: 'Petit-déjeuner',
    time: 12, level: 2, kcal: 450, protein: 18, carbs: 34, fat: 27, tags: ['végé'],
    ingredients: ['2 tranches de pain au levain', '1/2 avocat', '1 œuf', 'Citron, piment, sel'],
    steps: ['Fais frémir de l\'eau avec un filet de vinaigre, poche l\'œuf 3 minutes.', 'Écrase l\'avocat avec citron et sel.', 'Étale sur le pain grillé et pose l\'œuf dessus.']
  },
  {
    id: 'poulet-riz-brocoli', name: 'Poulet, riz et brocoli', emoji: '🍗', cat: 'Plat',
    time: 25, level: 1, kcal: 560, protein: 45, carbs: 65, fat: 12, tags: ['protéiné'],
    ingredients: ['150 g de blanc de poulet', '70 g de riz basmati (cru)', '150 g de brocoli', '1 c. à café d\'huile d\'olive', 'Sauce soja, ail'],
    steps: ['Cuis le riz selon le paquet.', 'Fais cuire le brocoli 6 minutes à la vapeur.', 'Saisis le poulet en dés à l\'huile 8 minutes avec l\'ail, déglace à la sauce soja.']
  },
  {
    id: 'saumon-patate-douce', name: 'Saumon au four et patate douce', emoji: '🐟', cat: 'Plat',
    time: 35, level: 2, kcal: 620, protein: 36, carbs: 52, fat: 28, tags: ['protéiné'],
    ingredients: ['130 g de pavé de saumon', '250 g de patate douce', '100 g de haricots verts', '1 c. à café d\'huile d\'olive', 'Citron, aneth'],
    steps: ['Préchauffe le four à 200 °C.', 'Enfourne la patate douce en cubes avec l\'huile 15 minutes.', 'Ajoute le saumon et les haricots, cuis encore 12 minutes. Arrose de citron.']
  },
  {
    id: 'pates-thon-tomate', name: 'Pâtes au thon et à la tomate', emoji: '🍝', cat: 'Plat',
    time: 15, level: 1, kcal: 590, protein: 38, carbs: 82, fat: 11, tags: ['protéiné'],
    ingredients: ['100 g de pâtes complètes (crues)', '1 boîte de thon au naturel (110 g)', '150 g de coulis de tomate', '1 c. à café d\'huile d\'olive', 'Basilic, ail'],
    steps: ['Cuis les pâtes.', 'Fais revenir l\'ail dans l\'huile, ajoute le coulis et le thon émietté, laisse mijoter 5 minutes.', 'Mélange aux pâtes et ajoute le basilic.']
  },
  {
    id: 'chili-con-carne', name: 'Chili con carne', emoji: '🌶️', cat: 'Plat',
    time: 40, level: 2, kcal: 610, protein: 40, carbs: 62, fat: 20, tags: ['protéiné'],
    ingredients: ['125 g de bœuf haché 5 %', '120 g de haricots rouges', '1/2 oignon, 1/2 poivron', '150 g de tomates concassées', '60 g de riz (cru)', 'Cumin, paprika, piment'],
    steps: ['Fais revenir l\'oignon et le poivron, puis la viande.', 'Ajoute épices, tomates et haricots, laisse mijoter 25 minutes.', 'Sers avec le riz.']
  },
  {
    id: 'curry-pois-chiches', name: 'Curry de pois chiches au lait de coco', emoji: '🍛', cat: 'Plat',
    time: 30, level: 2, kcal: 580, protein: 18, carbs: 78, fat: 21, tags: ['végé', 'vegan'],
    ingredients: ['150 g de pois chiches cuits', '80 mL de lait de coco léger', '100 g d\'épinards', '1/2 oignon, 1 gousse d\'ail', '60 g de riz (cru)', 'Pâte de curry'],
    steps: ['Fais revenir oignon, ail et curry 3 minutes.', 'Ajoute pois chiches et lait de coco, mijote 15 minutes.', 'Incorpore les épinards à la fin et sers avec le riz.']
  },
  {
    id: 'omelette-legumes', name: 'Omelette aux légumes et fromage', emoji: '🥚', cat: 'Plat',
    time: 12, level: 1, kcal: 410, protein: 30, carbs: 8, fat: 29, tags: ['végé', 'protéiné'],
    ingredients: ['3 œufs', '1/2 poivron, champignons, oignon', '20 g d\'emmental râpé', '1 c. à café d\'huile'],
    steps: ['Fais revenir les légumes 5 minutes.', 'Verse les œufs battus, ajoute le fromage.', 'Cuis à feu moyen puis replie l\'omelette.']
  },
  {
    id: 'bowl-quinoa', name: 'Bowl quinoa, feta et légumes croquants', emoji: '🥗', cat: 'Plat',
    time: 20, level: 1, kcal: 520, protein: 19, carbs: 55, fat: 24, tags: ['végé'],
    ingredients: ['60 g de quinoa (cru)', '40 g de feta', '1/2 concombre, tomates cerises', '1/4 avocat', 'Vinaigrette citron et huile d\'olive'],
    steps: ['Cuis le quinoa 12 minutes et laisse tiédir.', 'Coupe les légumes et la feta.', 'Assemble le bol et arrose de vinaigrette.']
  },
  {
    id: 'wok-tofu', name: 'Wok de tofu, nouilles et légumes', emoji: '🥢', cat: 'Plat',
    time: 20, level: 2, kcal: 540, protein: 28, carbs: 64, fat: 18, tags: ['végé', 'vegan'],
    ingredients: ['150 g de tofu ferme', '70 g de nouilles de riz', '200 g de légumes pour wok', '1 c. à soupe de sauce soja', '1 c. à café d\'huile de sésame', 'Gingembre'],
    steps: ['Fais dorer le tofu en cubes dans l\'huile.', 'Ajoute les légumes et le gingembre, saute 5 minutes.', 'Ajoute les nouilles cuites et la sauce soja, mélange.']
  },
  {
    id: 'steak-haricots', name: 'Steak haché, purée et haricots verts', emoji: '🥩', cat: 'Plat',
    time: 20, level: 1, kcal: 600, protein: 38, carbs: 45, fat: 28, tags: ['protéiné'],
    ingredients: ['1 steak haché 15 % (125 g)', '250 g de pommes de terre', '50 mL de lait', '150 g de haricots verts'],
    steps: ['Cuis les pommes de terre 15 minutes, écrase-les avec le lait.', 'Fais cuire les haricots verts 8 minutes.', 'Poêle le steak 2 à 3 minutes de chaque côté.']
  },
  {
    id: 'soupe-lentilles', name: 'Soupe de lentilles corail', emoji: '🍲', cat: 'Plat',
    time: 30, level: 1, kcal: 380, protein: 20, carbs: 55, fat: 8, tags: ['végé', 'vegan'],
    ingredients: ['80 g de lentilles corail', '1 carotte, 1/2 oignon', '200 mL de bouillon de légumes', '50 mL de lait de coco léger', 'Cumin, curcuma'],
    steps: ['Fais revenir oignon et carotte avec les épices.', 'Ajoute lentilles et bouillon, cuis 20 minutes.', 'Mixe avec le lait de coco.']
  },
  {
    id: 'wrap-poulet', name: 'Wrap poulet, crudités et sauce yaourt', emoji: '🌯', cat: 'Plat',
    time: 10, level: 1, kcal: 480, protein: 35, carbs: 45, fat: 16, tags: ['protéiné'],
    ingredients: ['1 grande tortilla de blé', '100 g de poulet cuit', 'Salade, tomate, carotte râpée', '2 c. à soupe de yaourt grec', 'Citron, herbes'],
    steps: ['Mélange le yaourt avec citron et herbes.', 'Garnis la tortilla de poulet, crudités et sauce.', 'Roule bien serré et coupe en deux.']
  },
  {
    id: 'salade-nicoise', name: 'Salade niçoise', emoji: '🥬', cat: 'Plat',
    time: 20, level: 1, kcal: 450, protein: 30, carbs: 22, fat: 26, tags: ['protéiné', 'sans gluten'],
    ingredients: ['1 boîte de thon (80 g)', '2 œufs durs', '150 g de pommes de terre cuites', 'Salade, tomates, olives, haricots verts', '1 c. à soupe d\'huile d\'olive'],
    steps: ['Cuis les œufs 9 minutes et les pommes de terre si besoin.', 'Assemble tous les ingrédients dans un grand saladier.', 'Assaisonne d\'huile, vinaigre, sel et poivre.']
  },
  {
    id: 'risotto-champignons', name: 'Risotto aux champignons', emoji: '🍄', cat: 'Plat',
    time: 35, level: 3, kcal: 590, protein: 16, carbs: 85, fat: 19, tags: ['végé'],
    ingredients: ['80 g de riz arborio', '150 g de champignons', '1/2 échalote', '400 mL de bouillon chaud', '20 g de parmesan', '10 g de beurre'],
    steps: ['Fais revenir l\'échalote et les champignons, puis nacre le riz 2 minutes.', 'Ajoute le bouillon louche par louche en remuant, 18 minutes.', 'Hors du feu, ajoute beurre et parmesan.']
  },
  {
    id: 'poke-saumon', name: 'Poke bowl saumon et edamame', emoji: '🍣', cat: 'Plat',
    time: 20, level: 2, kcal: 640, protein: 34, carbs: 70, fat: 23, tags: ['protéiné'],
    ingredients: ['100 g de saumon frais', '70 g de riz à sushi (cru)', '50 g d\'edamame', '1/4 avocat, concombre, mangue', 'Sauce soja, sésame'],
    steps: ['Cuis le riz et assaisonne-le d\'un peu de vinaigre de riz.', 'Coupe le saumon et les légumes en dés.', 'Assemble le bol, arrose de sauce soja et parsème de sésame.']
  },
  {
    id: 'croque-monsieur', name: 'Croque-monsieur complet', emoji: '🥪', cat: 'Plat',
    time: 12, level: 1, kcal: 520, protein: 30, carbs: 40, fat: 26, tags: [],
    ingredients: ['4 tranches de pain de mie complet', '2 tranches de jambon', '40 g d\'emmental', '1 c. à café de moutarde', 'Salade verte'],
    steps: ['Monte les croques avec moutarde, jambon et fromage.', 'Fais-les dorer 5 à 6 minutes à la poêle ou au four.', 'Sers avec une salade.']
  },
  {
    id: 'gratin-courgettes', name: 'Gratin de courgettes à la ricotta', emoji: '🥒', cat: 'Plat',
    time: 45, level: 2, kcal: 360, protein: 20, carbs: 18, fat: 23, tags: ['végé', 'sans gluten'],
    ingredients: ['2 courgettes', '100 g de ricotta', '1 œuf', '20 g de parmesan', 'Ail, thym'],
    steps: ['Fais revenir les courgettes en rondelles 8 minutes.', 'Mélange ricotta, œuf et la moitié du parmesan, ajoute aux courgettes.', 'Verse dans un plat, parsème de parmesan et enfourne 25 minutes à 200 °C.']
  },
  {
    id: 'pomme-beurre-cacahuete', name: 'Pomme et beurre de cacahuète', emoji: '🍎', cat: 'Encas',
    time: 2, level: 1, kcal: 190, protein: 4, carbs: 25, fat: 8, tags: ['végé', 'vegan', 'sans cuisson'],
    ingredients: ['1 pomme', '1 c. à soupe de beurre de cacahuète'],
    steps: ['Coupe la pomme en quartiers et trempe-les dans le beurre de cacahuète.']
  },
  {
    id: 'fromage-blanc-noix', name: 'Fromage blanc, noix et miel', emoji: '🥛', cat: 'Encas',
    time: 2, level: 1, kcal: 230, protein: 16, carbs: 18, fat: 10, tags: ['végé', 'protéiné', 'sans cuisson'],
    ingredients: ['150 g de fromage blanc 3 %', '10 g de cerneaux de noix', '1 c. à café de miel'],
    steps: ['Verse le fromage blanc, ajoute les noix concassées et le miel.']
  },
  {
    id: 'houmous-crudites', name: 'Houmous et bâtonnets de crudités', emoji: '🥕', cat: 'Encas',
    time: 5, level: 1, kcal: 210, protein: 7, carbs: 20, fat: 11, tags: ['végé', 'vegan', 'sans cuisson'],
    ingredients: ['60 g de houmous', '1 carotte', '1/2 concombre', '1/2 poivron'],
    steps: ['Coupe les légumes en bâtonnets et sers avec le houmous.']
  },
  {
    id: 'oeufs-durs', name: 'Deux œufs durs', emoji: '🥚', cat: 'Encas',
    time: 10, level: 1, kcal: 150, protein: 13, carbs: 1, fat: 10, tags: ['végé', 'protéiné', 'sans gluten'],
    ingredients: ['2 œufs', 'Sel, poivre'],
    steps: ['Plonge les œufs dans l\'eau bouillante 9 minutes.', 'Refroidis-les dans l\'eau froide et écale-les.']
  },
  {
    id: 'smoothie-proteine', name: 'Smoothie banane, lait et whey', emoji: '🥤', cat: 'Encas',
    time: 3, level: 1, kcal: 320, protein: 30, carbs: 38, fat: 5, tags: ['protéiné', 'sans cuisson'],
    ingredients: ['1 banane', '250 mL de lait demi-écrémé', '1 dose de whey (25 g)', 'Glaçons'],
    steps: ['Mixe tout 30 secondes et sers frais.']
  },
  {
    id: 'amandes-chocolat', name: 'Amandes et carré de chocolat noir', emoji: '🍫', cat: 'Encas',
    time: 1, level: 1, kcal: 200, protein: 6, carbs: 8, fat: 16, tags: ['végé', 'sans cuisson'],
    ingredients: ['20 g d\'amandes', '10 g de chocolat noir 70 %'],
    steps: ['Rien à préparer : savoure.']
  },
  {
    id: 'galettes-riz-thon', name: 'Galettes de riz, fromage frais et saumon fumé', emoji: '🍘', cat: 'Encas',
    time: 4, level: 1, kcal: 220, protein: 14, carbs: 22, fat: 8, tags: ['protéiné', 'sans cuisson'],
    ingredients: ['3 galettes de riz', '30 g de fromage frais léger', '40 g de saumon fumé', 'Aneth'],
    steps: ['Tartine les galettes de fromage frais et ajoute le saumon et l\'aneth.']
  },
  {
    id: 'mug-cake', name: 'Mug cake chocolat express', emoji: '☕', cat: 'Dessert',
    time: 5, level: 1, kcal: 280, protein: 10, carbs: 32, fat: 12, tags: ['végé'],
    ingredients: ['1 œuf', '20 g de farine', '10 g de cacao', '15 g de sucre', '10 g de chocolat noir'],
    steps: ['Mélange tout dans une grande tasse.', 'Fais cuire 60 à 70 secondes au micro-ondes.']
  },
  {
    id: 'compote-yaourt', name: 'Yaourt grec, compote et crumble', emoji: '🍨', cat: 'Dessert',
    time: 3, level: 1, kcal: 240, protein: 12, carbs: 30, fat: 8, tags: ['végé', 'sans cuisson'],
    ingredients: ['125 g de yaourt grec', '100 g de compote sans sucre ajouté', '15 g de biscuit émietté'],
    steps: ['Superpose compote et yaourt dans un verre, parsème de biscuit.']
  },
  {
    id: 'pomme-four', name: 'Pomme au four à la cannelle', emoji: '🍏', cat: 'Dessert',
    time: 25, level: 1, kcal: 150, protein: 1, carbs: 32, fat: 3, tags: ['végé', 'sans gluten'],
    ingredients: ['1 pomme', '1 c. à café de sucre roux', '3 g de beurre', 'Cannelle'],
    steps: ['Évide la pomme, garnis de sucre, beurre et cannelle.', 'Enfourne 20 minutes à 180 °C.']
  }
];
