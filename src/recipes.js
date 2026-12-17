// Catalogue de plats et recettes intégré à l'app. Valeurs nutritionnelles pour UNE portion.
// time = minutes au total ; level = 1 (très facile), 2 (facile), 3 (un peu technique) ;
// cost = coût estimé d'une portion en euros (supermarché, France) ; makes = quantité préparée quand les ingrédients sont donnés pour une fournée.
export const CATEGORIES = ['Petit-déjeuner', 'Plat', 'Encas', 'Dessert'];
export const LEVELS = { 1: 'Très facile', 2: 'Facile', 3: 'Plus technique' };

export const RECIPES = [
  {
    id: 'porridge-banane', name: 'Porridge banane et beurre de cacahuète', emoji: '🥣', cat: 'Petit-déjeuner',
    time: 8, level: 1, cost: 0.8, kcal: 480, protein: 17, carbs: 68, fat: 16, tags: ['végé'],
    ingredients: ['60 g de flocons d\'avoine', '250 mL de lait demi-écrémé', '1 banane', '1 c. à soupe de beurre de cacahuète', '1 pincée de cannelle'],
    steps: ['Fais chauffer l\'avoine et le lait 4 à 5 minutes en remuant.', 'Coupe la banane en rondelles.', 'Verse dans un bol, ajoute la banane, le beurre de cacahuète et la cannelle.']
  },
  {
    id: 'oeufs-brouilles', name: 'Œufs brouillés sur pain complet', emoji: '🍳', cat: 'Petit-déjeuner',
    time: 10, level: 1, cost: 1.1, kcal: 420, protein: 24, carbs: 32, fat: 21, tags: ['végé', 'protéiné'],
    ingredients: ['3 œufs', '2 tranches de pain complet', '5 g de beurre', 'Ciboulette, sel, poivre'],
    steps: ['Bats les œufs avec sel et poivre.', 'Fais fondre le beurre à feu doux, verse les œufs et remue sans arrêt 3 minutes.', 'Sers sur le pain grillé avec la ciboulette.']
  },
  {
    id: 'skyr-fruits', name: 'Bol de skyr, fruits rouges et granola', emoji: '🫐', cat: 'Petit-déjeuner',
    time: 3, level: 1, cost: 1.9, kcal: 330, protein: 25, carbs: 42, fat: 6, tags: ['végé', 'protéiné', 'sans cuisson'],
    ingredients: ['200 g de skyr nature', '100 g de fruits rouges', '30 g de granola', '1 c. à café de miel'],
    steps: ['Verse le skyr dans un bol.', 'Ajoute les fruits rouges, le granola et le miel.']
  },
  {
    id: 'pancakes-proteines', name: 'Pancakes avoine et blanc d\'œuf', emoji: '🥞', cat: 'Petit-déjeuner',
    time: 15, level: 2, cost: 0.9, kcal: 390, protein: 28, carbs: 50, fat: 8, tags: ['végé', 'protéiné'],
    ingredients: ['50 g de flocons d\'avoine mixés', '3 blancs d\'œufs', '1 banane écrasée', '1/2 sachet de levure', '1 c. à café d\'huile'],
    steps: ['Mélange tous les ingrédients jusqu\'à obtenir une pâte lisse.', 'Huile légèrement une poêle chaude.', 'Cuis de petits pancakes 1 à 2 minutes de chaque côté.']
  },
  {
    id: 'tartine-avocat', name: 'Tartine avocat et œuf poché', emoji: '🥑', cat: 'Petit-déjeuner',
    time: 12, level: 2, cost: 1.6, kcal: 450, protein: 18, carbs: 34, fat: 27, tags: ['végé'],
    ingredients: ['2 tranches de pain au levain', '1/2 avocat', '1 œuf', 'Citron, piment, sel'],
    steps: ['Fais frémir de l\'eau avec un filet de vinaigre, poche l\'œuf 3 minutes.', 'Écrase l\'avocat avec citron et sel.', 'Étale sur le pain grillé et pose l\'œuf dessus.']
  },
  {
    id: 'poulet-riz-brocoli', name: 'Poulet, riz et brocoli', emoji: '🍗', cat: 'Plat',
    time: 25, level: 1, cost: 2.6, kcal: 560, protein: 45, carbs: 65, fat: 12, tags: ['protéiné'],
    ingredients: ['150 g de blanc de poulet', '70 g de riz basmati (cru)', '150 g de brocoli', '1 c. à café d\'huile d\'olive', 'Sauce soja, ail'],
    steps: ['Cuis le riz selon le paquet.', 'Fais cuire le brocoli 6 minutes à la vapeur.', 'Saisis le poulet en dés à l\'huile 8 minutes avec l\'ail, déglace à la sauce soja.']
  },
  {
    id: 'saumon-patate-douce', name: 'Saumon au four et patate douce', emoji: '🐟', cat: 'Plat',
    time: 35, level: 2, cost: 4.0, kcal: 620, protein: 36, carbs: 52, fat: 28, tags: ['protéiné'],
    ingredients: ['130 g de pavé de saumon', '250 g de patate douce', '100 g de haricots verts', '1 c. à café d\'huile d\'olive', 'Citron, aneth'],
    steps: ['Préchauffe le four à 200 °C.', 'Enfourne la patate douce en cubes avec l\'huile 15 minutes.', 'Ajoute le saumon et les haricots, cuis encore 12 minutes. Arrose de citron.']
  },
  {
    id: 'pates-thon-tomate', name: 'Pâtes au thon et à la tomate', emoji: '🍝', cat: 'Plat',
    time: 15, level: 1, cost: 1.9, kcal: 590, protein: 38, carbs: 82, fat: 11, tags: ['protéiné'],
    ingredients: ['100 g de pâtes complètes (crues)', '1 boîte de thon au naturel (110 g)', '150 g de coulis de tomate', '1 c. à café d\'huile d\'olive', 'Basilic, ail'],
    steps: ['Cuis les pâtes.', 'Fais revenir l\'ail dans l\'huile, ajoute le coulis et le thon émietté, laisse mijoter 5 minutes.', 'Mélange aux pâtes et ajoute le basilic.']
  },
  {
    id: 'chili-con-carne', name: 'Chili con carne', emoji: '🌶️', cat: 'Plat',
    time: 40, level: 2, cost: 2.4, kcal: 610, protein: 40, carbs: 62, fat: 20, tags: ['protéiné'],
    ingredients: ['125 g de bœuf haché 5 %', '120 g de haricots rouges', '1/2 oignon, 1/2 poivron', '150 g de tomates concassées', '60 g de riz (cru)', 'Cumin, paprika, piment'],
    steps: ['Fais revenir l\'oignon et le poivron, puis la viande.', 'Ajoute épices, tomates et haricots, laisse mijoter 25 minutes.', 'Sers avec le riz.']
  },
  {
    id: 'curry-pois-chiches', name: 'Curry de pois chiches au lait de coco', emoji: '🍛', cat: 'Plat',
    time: 30, level: 2, cost: 1.6, kcal: 580, protein: 18, carbs: 78, fat: 21, tags: ['végé', 'vegan'],
    ingredients: ['150 g de pois chiches cuits', '80 mL de lait de coco léger', '100 g d\'épinards', '1/2 oignon, 1 gousse d\'ail', '60 g de riz (cru)', 'Pâte de curry'],
    steps: ['Fais revenir oignon, ail et curry 3 minutes.', 'Ajoute pois chiches et lait de coco, mijote 15 minutes.', 'Incorpore les épinards à la fin et sers avec le riz.']
  },
  {
    id: 'omelette-legumes', name: 'Omelette aux légumes et fromage', emoji: '🥚', cat: 'Plat',
    time: 12, level: 1, cost: 1.4, kcal: 410, protein: 30, carbs: 8, fat: 29, tags: ['végé', 'protéiné'],
    ingredients: ['3 œufs', '1/2 poivron, champignons, oignon', '20 g d\'emmental râpé', '1 c. à café d\'huile'],
    steps: ['Fais revenir les légumes 5 minutes.', 'Verse les œufs battus, ajoute le fromage.', 'Cuis à feu moyen puis replie l\'omelette.']
  },
  {
    id: 'bowl-quinoa', name: 'Bowl quinoa, feta et légumes croquants', emoji: '🥗', cat: 'Plat',
    time: 20, level: 1, cost: 2.3, kcal: 520, protein: 19, carbs: 55, fat: 24, tags: ['végé'],
    ingredients: ['60 g de quinoa (cru)', '40 g de feta', '1/2 concombre, tomates cerises', '1/4 avocat', 'Vinaigrette citron et huile d\'olive'],
    steps: ['Cuis le quinoa 12 minutes et laisse tiédir.', 'Coupe les légumes et la feta.', 'Assemble le bol et arrose de vinaigrette.']
  },
  {
    id: 'wok-tofu', name: 'Wok de tofu, nouilles et légumes', emoji: '🥢', cat: 'Plat',
    time: 20, level: 2, cost: 2.2, kcal: 540, protein: 28, carbs: 64, fat: 18, tags: ['végé', 'vegan'],
    ingredients: ['150 g de tofu ferme', '70 g de nouilles de riz', '200 g de légumes pour wok', '1 c. à soupe de sauce soja', '1 c. à café d\'huile de sésame', 'Gingembre'],
    steps: ['Fais dorer le tofu en cubes dans l\'huile.', 'Ajoute les légumes et le gingembre, saute 5 minutes.', 'Ajoute les nouilles cuites et la sauce soja, mélange.']
  },
  {
    id: 'steak-haricots', name: 'Steak haché, purée et haricots verts', emoji: '🥩', cat: 'Plat',
    time: 20, level: 1, cost: 2.3, kcal: 600, protein: 38, carbs: 45, fat: 28, tags: ['protéiné'],
    ingredients: ['1 steak haché 15 % (125 g)', '250 g de pommes de terre', '50 mL de lait', '150 g de haricots verts'],
    steps: ['Cuis les pommes de terre 15 minutes, écrase-les avec le lait.', 'Fais cuire les haricots verts 8 minutes.', 'Poêle le steak 2 à 3 minutes de chaque côté.']
  },
  {
    id: 'soupe-lentilles', name: 'Soupe de lentilles corail', emoji: '🍲', cat: 'Plat',
    time: 30, level: 1, cost: 0.9, kcal: 380, protein: 20, carbs: 55, fat: 8, tags: ['végé', 'vegan'],
    ingredients: ['80 g de lentilles corail', '1 carotte, 1/2 oignon', '200 mL de bouillon de légumes', '50 mL de lait de coco léger', 'Cumin, curcuma'],
    steps: ['Fais revenir oignon et carotte avec les épices.', 'Ajoute lentilles et bouillon, cuis 20 minutes.', 'Mixe avec le lait de coco.']
  },
  {
    id: 'wrap-poulet', name: 'Wrap poulet, crudités et sauce yaourt', emoji: '🌯', cat: 'Plat',
    time: 10, level: 1, cost: 2.2, kcal: 480, protein: 35, carbs: 45, fat: 16, tags: ['protéiné'],
    ingredients: ['1 grande tortilla de blé', '100 g de poulet cuit', 'Salade, tomate, carotte râpée', '2 c. à soupe de yaourt grec', 'Citron, herbes'],
    steps: ['Mélange le yaourt avec citron et herbes.', 'Garnis la tortilla de poulet, crudités et sauce.', 'Roule bien serré et coupe en deux.']
  },
  {
    id: 'salade-nicoise', name: 'Salade niçoise', emoji: '🥬', cat: 'Plat',
    time: 20, level: 1, cost: 2.6, kcal: 450, protein: 30, carbs: 22, fat: 26, tags: ['protéiné', 'sans gluten'],
    ingredients: ['1 boîte de thon (80 g)', '2 œufs durs', '150 g de pommes de terre cuites', 'Salade, tomates, olives, haricots verts', '1 c. à soupe d\'huile d\'olive'],
    steps: ['Cuis les œufs 9 minutes et les pommes de terre si besoin.', 'Assemble tous les ingrédients dans un grand saladier.', 'Assaisonne d\'huile, vinaigre, sel et poivre.']
  },
  {
    id: 'risotto-champignons', name: 'Risotto aux champignons', emoji: '🍄', cat: 'Plat',
    time: 35, level: 3, cost: 2.0, kcal: 590, protein: 16, carbs: 85, fat: 19, tags: ['végé'],
    ingredients: ['80 g de riz arborio', '150 g de champignons', '1/2 échalote', '400 mL de bouillon chaud', '20 g de parmesan', '10 g de beurre'],
    steps: ['Fais revenir l\'échalote et les champignons, puis nacre le riz 2 minutes.', 'Ajoute le bouillon louche par louche en remuant, 18 minutes.', 'Hors du feu, ajoute beurre et parmesan.']
  },
  {
    id: 'poke-saumon', name: 'Poke bowl saumon et edamame', emoji: '🍣', cat: 'Plat',
    time: 20, level: 2, cost: 4.5, kcal: 640, protein: 34, carbs: 70, fat: 23, tags: ['protéiné'],
    ingredients: ['100 g de saumon frais', '70 g de riz à sushi (cru)', '50 g d\'edamame', '1/4 avocat, concombre, mangue', 'Sauce soja, sésame'],
    steps: ['Cuis le riz et assaisonne-le d\'un peu de vinaigre de riz.', 'Coupe le saumon et les légumes en dés.', 'Assemble le bol, arrose de sauce soja et parsème de sésame.']
  },
  {
    id: 'croque-monsieur', name: 'Croque-monsieur complet', emoji: '🥪', cat: 'Plat',
    time: 12, level: 1, cost: 1.6, kcal: 520, protein: 30, carbs: 40, fat: 26, tags: [],
    ingredients: ['4 tranches de pain de mie complet', '2 tranches de jambon', '40 g d\'emmental', '1 c. à café de moutarde', 'Salade verte'],
    steps: ['Monte les croques avec moutarde, jambon et fromage.', 'Fais-les dorer 5 à 6 minutes à la poêle ou au four.', 'Sers avec une salade.']
  },
  {
    id: 'gratin-courgettes', name: 'Gratin de courgettes à la ricotta', emoji: '🥒', cat: 'Plat',
    time: 45, level: 2, cost: 2.1, kcal: 360, protein: 20, carbs: 18, fat: 23, tags: ['végé', 'sans gluten'],
    ingredients: ['2 courgettes', '100 g de ricotta', '1 œuf', '20 g de parmesan', 'Ail, thym'],
    steps: ['Fais revenir les courgettes en rondelles 8 minutes.', 'Mélange ricotta, œuf et la moitié du parmesan, ajoute aux courgettes.', 'Verse dans un plat, parsème de parmesan et enfourne 25 minutes à 200 °C.']
  },
  {
    id: 'pomme-beurre-cacahuete', name: 'Pomme et beurre de cacahuète', emoji: '🍎', cat: 'Encas',
    time: 2, level: 1, cost: 0.5, kcal: 190, protein: 4, carbs: 25, fat: 8, tags: ['végé', 'vegan', 'sans cuisson'],
    ingredients: ['1 pomme', '1 c. à soupe de beurre de cacahuète'],
    steps: ['Coupe la pomme en quartiers et trempe-les dans le beurre de cacahuète.']
  },
  {
    id: 'fromage-blanc-noix', name: 'Fromage blanc, noix et miel', emoji: '🥛', cat: 'Encas',
    time: 2, level: 1, cost: 0.8, kcal: 230, protein: 16, carbs: 18, fat: 10, tags: ['végé', 'protéiné', 'sans cuisson'],
    ingredients: ['150 g de fromage blanc 3 %', '10 g de cerneaux de noix', '1 c. à café de miel'],
    steps: ['Verse le fromage blanc, ajoute les noix concassées et le miel.']
  },
  {
    id: 'houmous-crudites', name: 'Houmous et bâtonnets de crudités', emoji: '🥕', cat: 'Encas',
    time: 5, level: 1, cost: 1.3, kcal: 210, protein: 7, carbs: 20, fat: 11, tags: ['végé', 'vegan', 'sans cuisson'],
    ingredients: ['60 g de houmous', '1 carotte', '1/2 concombre', '1/2 poivron'],
    steps: ['Coupe les légumes en bâtonnets et sers avec le houmous.']
  },
  {
    id: 'oeufs-durs', name: 'Deux œufs durs', emoji: '🥚', cat: 'Encas',
    time: 10, level: 1, cost: 0.6, kcal: 150, protein: 13, carbs: 1, fat: 10, tags: ['végé', 'protéiné', 'sans gluten'],
    ingredients: ['2 œufs', 'Sel, poivre'],
    steps: ['Plonge les œufs dans l\'eau bouillante 9 minutes.', 'Refroidis-les dans l\'eau froide et écale-les.']
  },
  {
    id: 'smoothie-proteine', name: 'Smoothie banane, lait et whey', emoji: '🥤', cat: 'Encas',
    time: 3, level: 1, cost: 1.2, kcal: 320, protein: 30, carbs: 38, fat: 5, tags: ['protéiné', 'sans cuisson'],
    ingredients: ['1 banane', '250 mL de lait demi-écrémé', '1 dose de whey (25 g)', 'Glaçons'],
    steps: ['Mixe tout 30 secondes et sers frais.']
  },
  {
    id: 'amandes-chocolat', name: 'Amandes et carré de chocolat noir', emoji: '🍫', cat: 'Encas',
    time: 1, level: 1, cost: 0.5, kcal: 200, protein: 6, carbs: 8, fat: 16, tags: ['végé', 'sans cuisson'],
    ingredients: ['20 g d\'amandes', '10 g de chocolat noir 70 %'],
    steps: ['Rien à préparer : savoure.']
  },
  {
    id: 'galettes-riz-thon', name: 'Galettes de riz, fromage frais et saumon fumé', emoji: '🍘', cat: 'Encas',
    time: 4, level: 1, cost: 1.6, kcal: 220, protein: 14, carbs: 22, fat: 8, tags: ['protéiné', 'sans cuisson'],
    ingredients: ['3 galettes de riz', '30 g de fromage frais léger', '40 g de saumon fumé', 'Aneth'],
    steps: ['Tartine les galettes de fromage frais et ajoute le saumon et l\'aneth.']
  },
  {
    id: 'mug-cake', name: 'Mug cake chocolat express', emoji: '☕', cat: 'Dessert',
    time: 5, level: 1, cost: 0.5, kcal: 280, protein: 10, carbs: 32, fat: 12, tags: ['végé'],
    ingredients: ['1 œuf', '20 g de farine', '10 g de cacao', '15 g de sucre', '10 g de chocolat noir'],
    steps: ['Mélange tout dans une grande tasse.', 'Fais cuire 60 à 70 secondes au micro-ondes.']
  },
  {
    id: 'compote-yaourt', name: 'Yaourt grec, compote et crumble', emoji: '🍨', cat: 'Dessert',
    time: 3, level: 1, cost: 0.9, kcal: 240, protein: 12, carbs: 30, fat: 8, tags: ['végé', 'sans cuisson'],
    ingredients: ['125 g de yaourt grec', '100 g de compote sans sucre ajouté', '15 g de biscuit émietté'],
    steps: ['Superpose compote et yaourt dans un verre, parsème de biscuit.']
  },
  {
    id: 'pomme-four', name: 'Pomme au four à la cannelle', emoji: '🍏', cat: 'Dessert',
    time: 25, level: 1, cost: 0.5, kcal: 150, protein: 1, carbs: 32, fat: 3, tags: ['végé', 'sans gluten'],
    ingredients: ['1 pomme', '1 c. à café de sucre roux', '3 g de beurre', 'Cannelle'],
    steps: ['Évide la pomme, garnis de sucre, beurre et cannelle.', 'Enfourne 20 minutes à 180 °C.']
  },

  // Idées « meal prep » : se préparent à l'avance et se gardent 3 à 4 jours au frais.
  {
    id: 'sliders-oeuf-chorizo', name: 'Mini-burgers œuf, chorizo et cheddar', emoji: '🍔', cat: 'Petit-déjeuner',
    time: 20, level: 2, cost: 1.9, kcal: 560, protein: 29, carbs: 44, fat: 30, tags: ['meal prep'],
    ingredients: ['2 petits pains briochés', '2 œufs', '25 g de chorizo en dés', '20 g de cheddar', '1 c. à café de ciboulette'],
    steps: ['Fais revenir le chorizo 2 minutes à sec.', 'Ajoute les œufs battus et brouille-les à feu doux.', 'Garnis les pains d\'œufs au chorizo et d\'une tranche de cheddar.', 'Passe 3 minutes au four à 180 °C pour faire fondre.']
  },
  {
    id: 'baked-oats-cookie', name: 'Avoine au four façon pâte à cookie', emoji: '🍪', cat: 'Petit-déjeuner',
    time: 35, level: 1, cost: 1.1, kcal: 430, protein: 26, carbs: 55, fat: 11, tags: ['végé', 'protéiné', 'meal prep'],
    ingredients: ['50 g de flocons d\'avoine', '1/2 banane écrasée', '120 mL de lait', '15 g de whey vanille', '10 g de pépites de chocolat', '1/2 c. à café de levure'],
    steps: ['Préchauffe le four à 180 °C.', 'Mélange tout sauf les pépites, verse dans un petit plat.', 'Parsème de pépites et enfourne 25 minutes.', 'Coupe en carrés une fois tiède.']
  },
  {
    id: 'quesadilla-bacon-oeuf', name: 'Quesadillas œuf, bacon et cheddar', emoji: '🌮', cat: 'Petit-déjeuner',
    time: 15, level: 1, cost: 1.6, kcal: 520, protein: 30, carbs: 34, fat: 29, tags: ['protéiné', 'meal prep'],
    ingredients: ['1 grande tortilla de blé', '2 œufs', '30 g de bacon', '25 g de cheddar râpé', 'Ciboulette'],
    steps: ['Fais griller le bacon puis brouille les œufs dans la même poêle.', 'Étale œufs, bacon et cheddar sur une moitié de tortilla et replie.', 'Dore 2 minutes de chaque côté et coupe en triangles.']
  },
  {
    id: 'bouchees-pancake-citron', name: 'Bouchées pancake citron et myrtilles', emoji: '🫐', cat: 'Petit-déjeuner',
    time: 25, level: 2, cost: 1.4, kcal: 360, protein: 20, carbs: 50, fat: 8, tags: ['végé', 'meal prep'],
    ingredients: ['50 g de farine', '1 œuf', '100 g de fromage blanc', '50 g de myrtilles', 'Zeste d\'1/2 citron', '1/2 c. à café de levure', '1 c. à café de sucre'],
    steps: ['Mélange farine, levure, sucre, œuf, fromage blanc et zeste.', 'Ajoute les myrtilles délicatement.', 'Verse dans des moules à mini-muffins et cuis 15 minutes à 180 °C.']
  },
  {
    id: 'muffins-oeuf-pizza', name: 'Muffins d\'œufs façon pizza', emoji: '🍕', cat: 'Petit-déjeuner',
    time: 25, level: 1, cost: 1.5, kcal: 380, protein: 28, carbs: 4, fat: 28, tags: ['protéiné', 'sans gluten', 'meal prep'],
    ingredients: ['3 œufs', '20 g de pepperoni', '30 g de mozzarella râpée', '1 c. à soupe de coulis de tomate', 'Origan'],
    steps: ['Bats les œufs avec le coulis et l\'origan.', 'Répartis dans 3 moules à muffins, ajoute mozzarella et pepperoni.', 'Cuis 18 minutes à 180 °C.']
  },
  {
    id: 'chia-cheesecake-fraise', name: 'Pots de chia façon cheesecake fraise', emoji: '🍓', cat: 'Petit-déjeuner',
    time: 10, level: 1, cost: 1.5, kcal: 330, protein: 18, carbs: 32, fat: 13, tags: ['végé', 'sans cuisson', 'meal prep'],
    ingredients: ['20 g de graines de chia', '150 mL de lait', '100 g de fromage blanc', '1 c. à café de miel', '80 g de fraises', '10 g de biscuit émietté'],
    steps: ['Mélange chia et lait, laisse gonfler au frais au moins 2 heures (ou la nuit).', 'Mélange fromage blanc et miel et dépose-le sur le chia.', 'Termine par les fraises en dés et le biscuit.']
  },
  {
    id: 'mac-poulet-hot-honey', name: 'Bol mac & cheese, poulet au miel pimenté', emoji: '🧀', cat: 'Plat',
    time: 30, level: 2, cost: 2.6, kcal: 720, protein: 52, carbs: 80, fat: 20, tags: ['protéiné', 'meal prep'],
    ingredients: ['80 g de macaronis (crus)', '130 g de blanc de poulet', '30 g de cheddar râpé', '100 mL de lait demi-écrémé', '1 c. à café de miel', 'Piment en flocons, paprika'],
    steps: ['Cuis les macaronis, égoutte et remets-les dans la casserole avec le lait et le cheddar jusqu\'à ce que ça nappe.', 'Assaisonne le poulet de paprika et poêle-le 8 minutes, puis tranche-le.', 'Chauffe le miel avec le piment et nappe le poulet posé sur les pâtes.']
  },
  {
    id: 'wrap-boeuf-taco', name: 'Wraps croustillants au bœuf façon taco', emoji: '🌯', cat: 'Plat',
    time: 20, level: 2, cost: 2.4, kcal: 560, protein: 36, carbs: 48, fat: 23, tags: ['protéiné', 'meal prep'],
    ingredients: ['1 grande tortilla de blé', '100 g de bœuf haché 5 %', '40 g de haricots rouges', '20 g de cheddar râpé', 'Salade, tomate', '1 c. à soupe de salsa', 'Épices à tacos'],
    steps: ['Cuis le bœuf avec les épices et les haricots 6 minutes.', 'Garnis la tortilla de bœuf, cheddar, salade, tomate et salsa, puis roule-la.', 'Dore-la côté pliure 2 minutes dans une poêle chaude pour qu\'elle croustille.']
  },
  {
    id: 'bol-saumon-sweet-chili', name: 'Bol saumon sauce chili douce', emoji: '🍣', cat: 'Plat',
    time: 25, level: 1, cost: 4.2, kcal: 690, protein: 37, carbs: 72, fat: 27, tags: ['protéiné', 'meal prep'],
    ingredients: ['120 g de pavé de saumon', '70 g de riz (cru)', '50 g d\'edamame', '50 g de chou rouge émincé', '1/2 concombre', '1/4 d\'avocat', '1 c. à soupe de sauce chili douce', '1 c. à café de mayonnaise légère'],
    steps: ['Cuis le riz.', 'Badigeonne le saumon de sauce chili et cuis-le 12 minutes à 200 °C.', 'Assemble riz, saumon, légumes et avocat, et nappe du reste de sauce mélangée à la mayonnaise.']
  },
  {
    id: 'salade-pates-bruschetta', name: 'Salade de pâtes au poulet façon bruschetta', emoji: '🍅', cat: 'Plat',
    time: 25, level: 1, cost: 2.5, kcal: 620, protein: 44, carbs: 64, fat: 19, tags: ['protéiné', 'meal prep'],
    ingredients: ['80 g de penne (crues)', '120 g de blanc de poulet', '100 g de tomates cerises', '30 g de mini-mozzarellas', '15 g de pesto', 'Basilic frais'],
    steps: ['Cuis les pâtes et rince-les à l\'eau froide.', 'Poêle le poulet en dés 8 minutes.', 'Mélange pâtes, pesto, poulet, tomates coupées, mozzarella et basilic.']
  },
  {
    id: 'bol-frites-grecques', name: 'Bol de frites au four à la grecque', emoji: '🍟', cat: 'Plat',
    time: 40, level: 2, cost: 2.3, kcal: 640, protein: 42, carbs: 58, fat: 25, tags: ['protéiné', 'meal prep'],
    ingredients: ['250 g de pommes de terre', '1 c. à café d\'huile d\'olive', '120 g de blanc de poulet', '60 g de tzatziki', '30 g de feta', '1 tomate, 1/4 d\'oignon rouge', 'Origan'],
    steps: ['Coupe les pommes de terre en frites, mélange avec l\'huile et l\'origan, cuis 30 minutes à 210 °C.', 'Poêle le poulet en dés pendant ce temps.', 'Garnis les frites de poulet, tomate, oignon, feta émiettée et tzatziki.']
  },
  {
    id: 'nouilles-boeuf-sesame', name: 'Nouilles au bœuf miel et sésame', emoji: '🍜', cat: 'Plat',
    time: 25, level: 2, cost: 3.2, kcal: 640, protein: 38, carbs: 76, fat: 18, tags: ['protéiné', 'meal prep'],
    ingredients: ['80 g de nouilles aux œufs', '120 g de bœuf émincé', '1/2 poivron rouge', '1 c. à soupe de sauce soja', '1 c. à café de miel', '1 c. à café d\'huile de sésame', 'Graines de sésame, oignon nouveau'],
    steps: ['Cuis les nouilles.', 'Saisis le bœuf à feu vif dans l\'huile de sésame 2 minutes, ajoute le poivron.', 'Ajoute soja, miel et nouilles, mélange 1 minute et parsème de sésame et d\'oignon.']
  },
  {
    id: 'pates-poulet-ail-beurre', name: 'Pâtes crémeuses au poulet, ail et beurre', emoji: '🧄', cat: 'Plat',
    time: 25, level: 2, cost: 2.6, kcal: 720, protein: 52, carbs: 70, fat: 24, tags: ['protéiné', 'meal prep'],
    ingredients: ['90 g de rigatoni (crus)', '130 g de blanc de poulet', '10 g de beurre', '2 gousses d\'ail', '50 mL de crème légère', '20 g de parmesan', 'Persil'],
    steps: ['Cuis les pâtes et garde un peu d\'eau de cuisson.', 'Dore le poulet 8 minutes, puis tranche-le.', 'Fais fondre le beurre avec l\'ail, ajoute crème, parmesan, pâtes et un peu d\'eau de cuisson. Sers avec le poulet.']
  },
  {
    id: 'conchiglioni-taco', name: 'Coquillettes géantes farcies façon taco', emoji: '🐚', cat: 'Plat',
    time: 45, level: 3, cost: 2.7, kcal: 690, protein: 40, carbs: 70, fat: 26, tags: ['protéiné', 'meal prep'],
    ingredients: ['80 g de conchiglioni (6 à 8 pâtes)', '110 g de bœuf haché 5 %', '80 g de salsa tomate', '25 g de cheddar râpé', '20 g de crème fraîche légère', '10 g de chips tortilla', 'Épices à tacos'],
    steps: ['Cuis les pâtes 2 minutes de moins que le paquet.', 'Cuis le bœuf avec les épices et la moitié de la salsa.', 'Farcis les pâtes, pose-les sur le reste de salsa, couvre de cheddar et enfourne 15 minutes à 190 °C.', 'Termine par la crème et les chips écrasées.']
  },
  {
    id: 'boeuf-orange-riz', name: 'Bœuf croustillant à l\'orange et riz', emoji: '🍊', cat: 'Plat',
    time: 30, level: 3, cost: 3.3, kcal: 650, protein: 36, carbs: 85, fat: 16, tags: ['protéiné', 'meal prep'],
    ingredients: ['120 g de bœuf en lanières', '15 g de fécule de maïs', '70 g de riz (cru)', 'Jus et zeste d\'1/2 orange', '1 c. à soupe de sauce soja', '1 c. à café de miel', '100 g de brocoli, 1/2 carotte', '1 c. à café d\'huile'],
    steps: ['Cuis le riz et les légumes à la vapeur.', 'Roule le bœuf dans la fécule et saisis-le à feu vif dans l\'huile jusqu\'à ce qu\'il croustille.', 'Ajoute jus, zeste, soja et miel et laisse réduire 1 minute. Sers sur le riz.']
  },
  {
    id: 'riz-poulet-brocoli-gratine', name: 'Riz au poulet et brocoli gratiné', emoji: '🥦', cat: 'Plat',
    time: 35, level: 1, cost: 2.4, kcal: 620, protein: 48, carbs: 62, fat: 18, tags: ['protéiné', 'meal prep'],
    ingredients: ['70 g de riz (cru)', '130 g de blanc de poulet', '120 g de brocoli', '80 mL de lait', '30 g de cheddar râpé', 'Ail en poudre, paprika'],
    steps: ['Cuis le riz et le brocoli.', 'Poêle le poulet en dés avec les épices.', 'Mélange le tout avec le lait dans un plat, couvre de cheddar et gratine 10 minutes à 200 °C.']
  },
  {
    id: 'steak-pommes-gratinees', name: 'Bouchées de bœuf et pommes de terre gratinées', emoji: '🥩', cat: 'Plat',
    time: 35, level: 2, cost: 4.5, kcal: 680, protein: 46, carbs: 50, fat: 32, tags: ['protéiné', 'sans gluten', 'meal prep'],
    ingredients: ['150 g de rumsteck', '250 g de pommes de terre', '25 g de cheddar râpé', '5 g de beurre', '1 gousse d\'ail', 'Persil, paprika'],
    steps: ['Coupe les pommes de terre en dés et rôtis-les 25 minutes à 210 °C, puis couvre de cheddar 3 minutes.', 'Coupe le bœuf en cubes et saisis-le 3 à 4 minutes à feu vif.', 'Ajoute beurre et ail en fin de cuisson et parsème de persil.']
  },
  {
    id: 'crevettes-curry-rouge', name: 'Crevettes au curry rouge et coco', emoji: '🍤', cat: 'Plat',
    time: 25, level: 2, cost: 4.0, kcal: 560, protein: 34, carbs: 70, fat: 15, tags: ['protéiné', 'sans gluten', 'meal prep'],
    ingredients: ['150 g de crevettes décortiquées', '100 mL de lait de coco léger', '1 c. à café de pâte de curry rouge', '1/2 poivron rouge', '70 g de riz (cru)', '1/2 citron vert'],
    steps: ['Cuis le riz.', 'Fais revenir la pâte de curry et le poivron 2 minutes, ajoute le lait de coco.', 'Ajoute les crevettes et cuis 4 minutes. Termine par le jus de citron vert.']
  },
  {
    id: 'brookie-proteine', name: 'Carrés brookie protéinés', emoji: '🍫', cat: 'Dessert',
    time: 35, level: 2, cost: 0.7, kcal: 220, protein: 12, carbs: 22, fat: 9, tags: ['végé', 'protéiné', 'meal prep'],
    makes: '9 carrés',
    ingredients: ['Brownie : 1 banane, 2 œufs, 40 g de cacao, 40 g de whey chocolat, 60 g de compote', 'Cookie : 80 g de flocons d\'avoine mixés, 40 g de beurre de cacahuète, 30 g de sucre, 1 œuf', '40 g de pépites de chocolat'],
    steps: ['Préchauffe le four à 180 °C.', 'Mélange séparément la pâte brownie et la pâte cookie.', 'Verse le brownie dans un plat de 20 cm, dépose la pâte cookie par cuillerées et les pépites.', 'Cuis 20 minutes, laisse refroidir et coupe en 9 carrés.']
  },
  {
    id: 'cheesecake-framboise-barres', name: 'Barres cheesecake à la framboise', emoji: '🍰', cat: 'Dessert',
    time: 30, level: 2, cost: 0.9, kcal: 210, protein: 10, carbs: 20, fat: 10, tags: ['végé', 'meal prep'],
    makes: '9 barres',
    ingredients: ['120 g de biscuits secs', '30 g de beurre fondu', '250 g de fromage frais léger', '250 g de fromage blanc', '2 œufs', '50 g de sucre', '125 g de framboises'],
    steps: ['Mélange biscuits émiettés et beurre, tasse dans un plat de 20 cm.', 'Fouette fromages, œufs et sucre, verse sur la base et ajoute les framboises écrasées en marbrure.', 'Cuis 30 minutes à 160 °C, puis laisse prendre 3 heures au frais avant de couper.']
  },
  {
    id: 'ecorce-tiramisu', name: 'Écorce glacée tiramisu au yaourt', emoji: '☕', cat: 'Dessert',
    time: 10, level: 1, cost: 0.6, kcal: 150, protein: 9, carbs: 16, fat: 5, tags: ['végé', 'sans cuisson', 'meal prep'],
    makes: '6 portions',
    ingredients: ['400 g de yaourt grec', '2 c. à soupe de miel', '1 c. à café d\'extrait de vanille', '2 c. à café de café soluble dilué dans 1 c. à soupe d\'eau', '4 biscuits à la cuillère', '1 c. à soupe de cacao'],
    steps: ['Mélange yaourt, miel et vanille.', 'Étale sur une plaque couverte de papier cuisson, ajoute des traits de café et les biscuits émiettés.', 'Saupoudre de cacao, congèle 3 heures et casse en morceaux.']
  },
  {
    id: 'mousse-choco-orange', name: 'Mousse chocolat-orange', emoji: '🍮', cat: 'Dessert',
    time: 20, level: 2, cost: 0.8, kcal: 230, protein: 9, carbs: 18, fat: 14, tags: ['végé', 'sans gluten', 'meal prep'],
    makes: '4 pots',
    ingredients: ['100 g de chocolat noir 70 %', '4 œufs', '1 c. à soupe de sucre', 'Zeste d\'1 orange'],
    steps: ['Fais fondre le chocolat et ajoute les jaunes et le zeste.', 'Monte les blancs en neige avec le sucre.', 'Incorpore-les délicatement au chocolat, répartis en 4 pots et laisse prendre 3 heures au frais.']
  },
  {
    id: 'bouchees-beignet-cannelle', name: 'Bouchées façon beignet à la cannelle', emoji: '🍩', cat: 'Dessert',
    time: 25, level: 2, cost: 0.5, kcal: 240, protein: 8, carbs: 38, fat: 6, tags: ['végé', 'meal prep'],
    makes: '20 bouchées (4 portions)',
    ingredients: ['150 g de farine', '150 g de yaourt grec', '1 c. à café de levure', '15 g de beurre fondu', '30 g de sucre', '1 c. à café de cannelle'],
    steps: ['Mélange farine, levure et yaourt jusqu\'à obtenir une pâte souple.', 'Forme 20 boules et cuis-les 12 minutes à 190 °C (ou 8 minutes au air fryer).', 'Badigeonne de beurre et roule dans le sucre à la cannelle.']
  },
  {
    id: 'verrines-citron-vert', name: 'Verrines citron vert façon tarte', emoji: '🍋', cat: 'Dessert',
    time: 15, level: 1, cost: 0.9, kcal: 220, protein: 12, carbs: 25, fat: 8, tags: ['végé', 'sans cuisson', 'meal prep'],
    makes: '4 verrines',
    ingredients: ['80 g de biscuits secs', '20 g de beurre fondu', '400 g de fromage blanc', '3 c. à soupe de lait concentré sucré', 'Jus et zeste de 2 citrons verts'],
    steps: ['Mélange biscuits émiettés et beurre et répartis dans 4 verrines.', 'Fouette fromage blanc, lait concentré, jus et zeste.', 'Verse sur les biscuits et laisse 1 heure au frais. Décore de zeste.']
  }
];
