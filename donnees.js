/* Données du voyage : textes, lieux, listes, prix. Tout se modifie ici. Vérifié le 18/12/2026. */
const G = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

const LIEUX = [
 {id:'kasbah',n:'Kasbah et son musée',c:'Histoire',z:'Médina',d:'1 h 30',p:'30 DH adulte, 5 DH enfant',h:'10 h à 18 h, fermé le mardi',t:"L'ancien palais du sultan, en haut de la vieille ville : mosaïques romaines, cours à colonnes, jardin, et à deux pas la porte qui s'ouvre sur le détroit.",e:'La terrasse au-dessus de la mer plaît à tous les âges.',q:'Musée de la Kasbah Tanger'},
 {id:'medina',n:'Médina et Petit Socco',c:'Histoire',z:'Médina',d:'2 à 3 h',p:'Gratuit',h:'Boutiques surtout de 10 h à 20 h',t:"Ruelles blanches et bleues, artisans, épices et pâtisseries autour de la petite place Souk Dakhli. Entrez par le Grand Socco et montez vers la Kasbah.",e:'Ruelles en pente : bonnes chaussures, et un point de rendez-vous si les grands partent devant.',q:'Petit Socco Tanger'},
 {id:'grandsocco',n:'Grand Socco et jardins de la Mendoubia',c:'Nature',z:'Centre',d:'1 h',p:'Gratuit',h:'Toute la journée',t:"La grande place ronde entre médina et ville nouvelle, sa fontaine et sa mosquée Sidi Bou Abid au minaret de faïence. À côté, un jardin avec un très vieux banian et des canons.",e:'Pause à l’ombre idéale en milieu de journée.',q:'Jardins de la Mendoubia Tanger'},
 {id:'hafa',n:'Café Hafa',c:'Vue',z:'Marshan',d:'1 h',p:'Un thé, quelques dirhams',h:'Le plus beau en fin d’après-midi',t:"Café en terrasses ouvert depuis 1921, face à l'Espagne. On y vient pour le thé à la menthe et la vue.",e:'Terrasses en escalier : gardez le plus jeune près de vous.',q:'Café Hafa Tanger'},
 {id:'tombes',n:'Tombes phéniciennes',c:'Vue',z:'Marshan',d:'30 min',p:'Gratuit',h:'Toute la journée',t:"Des tombes antiques creusées dans le rocher, devenues le belvédère où les familles viennent s'asseoir le soir.",e:'Falaise sans barrière partout : tenez la main.',q:'Tombes phéniciennes Tanger'},
 {id:'canons',n:'Terrasse des Paresseux',c:'Vue',z:'Centre',d:'20 min',p:'Gratuit',h:'Toute la journée',t:"Sour al-Maâgazine : une esplanade avec ses vieux canons pointés vers le port et le détroit, sur le boulevard Pasteur.",e:'Photo de famille facile sur les canons.',q:'Sour Maagazine Tanger'},
 {id:'legation',n:'Légation américaine',c:'Histoire',z:'Médina',d:'1 h',p:'Petit billet, à vérifier',h:'Horaires à vérifier',t:"Le sultan Moulay Slimane offrit cette maison aux États-Unis en 1821. Aujourd'hui c'est un musée et une bibliothèque, avec des patios très calmes.",e:'Plutôt à partir de 8 ans.',q:'Légation américaine Tanger'},
 {id:'batouta',n:'Ibn Battouta, le voyageur de Tanger',c:'Histoire',z:'Médina',d:'1 h',p:'À vérifier',h:'Horaires à vérifier',t:"Né ici en 1304, il partit à 21 ans pour le pèlerinage et ne rentra que près d'un quart de siècle plus tard. Un espace lui est consacré à Borj en-Naam.",e:'Racontez son voyage avant la visite.',q:'Borj en-Naam Ibn Battouta Tanger'},
 {id:'marina',n:'Corniche, marina et port',c:'Mer',z:'Baie',d:'2 h',p:'Gratuit',h:'Très animé après le maghrib',t:"La longue promenade de la baie, les bateaux, les vendeurs de maïs et de glaces. En juillet, toute la ville y marche le soir.",e:'Large et plate, parfaite à vélo. Les grands peuvent y faire un tour entre eux.',q:'Marina Bay Tanger'},
 {id:'plage',n:'Plage municipale',c:'Mer',z:'Baie',d:'½ journée',p:'Gratuit, parasol payant',h:'Plus calme le matin',t:"Grand croissant de sable en pleine ville, côté Méditerranée, plus abrité que l'Atlantique.",e:'La plus pratique pour se baigner avec un enfant.',q:'Plage municipale Tanger'},
 {id:'harris',n:'Villa Harris et son parc',c:'Nature',z:'Malabata',d:'1 h 30',p:'À vérifier',h:'Horaires à vérifier',t:"La maison du journaliste Walter Harris, restaurée en musée de peinture, entourée d'un grand parc ombragé près de la mer.",e:'Beaucoup d’espace pour courir.',q:'Villa Harris Tanger'},
 {id:'malabata',n:'Cap Malabata',c:'Vue',z:'Malabata',d:'1 h',p:'Gratuit',h:'Le matin pour la lumière',t:"De l'autre côté de la baie, un phare, des pins et la ville entière en face.",e:'À combiner avec la villa Harris.',q:'Cap Malabata'},
 {id:'perdicaris',n:'Parc Perdicaris (Rmilat)',c:'Nature',z:'Ouest',d:'2 h',p:'Parc gratuit',h:'Toute la journée',t:"Une forêt de pins et d'eucalyptus au-dessus du détroit, avec sentiers, belvédères et une ancienne villa transformée en petit musée.",e:'Le pique-nique préféré des familles tangéroises.',q:'Parc Perdicaris Tanger'},
 {id:'spartel',n:'Cap Spartel et son phare',c:'Vue',z:'Ouest',d:'1 h',p:'Environ 10 DH',h:'En journée',t:"La pointe nord-ouest du continent : l'Atlantique d'un côté, le détroit de l'autre. Le phare de 1864 abrite un musée.",e:'Coupe-vent utile même en juillet.',q:'Phare Cap Spartel'},
 {id:'hercule',n:"Grottes d'Hercule",c:'Nature',z:'Ouest',d:'30 à 45 min',p:'80 DH adulte étranger, 40 DH de 7 à 13 ans. Résident : 30 et 10 DH',h:'Environ 9 h à 17 h',t:"La fameuse ouverture sur l'océan dont la forme rappelle l'Afrique. Visite courte : à grouper avec le cap Spartel. Le nom vient d'une légende grecque.",e:'Espèces en dirhams. Sol humide : chaussures fermées.',q:"Grottes d'Hercule Tanger"},
 {id:'achakkar',n:"Plage d'Achakkar",c:'Mer',z:'Ouest',d:'½ journée',p:'Gratuit',h:'Magnifique au coucher du soleil',t:"La grande plage atlantique au pied des grottes : sable large, dromadaires et poneys à louer.",e:'Les ados aimeront les vagues et la balade à dromadaire. Courants forts : baignade surveillée seulement.',q:'Plage Achakkar'},
 {id:'mosquee5',n:'Mosquée Mohammed V',c:'Mosquée',z:'Iberia',d:'—',p:'—',h:'Aux heures de prière',t:"La grande mosquée de la ville moderne, au très haut minaret, pratique si vous logez vers Iberia ou le centre.",e:'Espace femmes à demander sur place.',q:'Mosquée Mohammed V Tanger'},
 {id:'grandemosquee',n:'Grande Mosquée de la médina',c:'Mosquée',z:'Médina',d:'—',p:'—',h:'Aux heures de prière',t:"Près du Petit Socco, bâtie sous Moulay Ismaïl après le départ des Anglais, à la fin du XVIIᵉ siècle.",e:'La plus simple pendant la visite de la médina.',q:'Grande Mosquée Tanger médina'},
 {id:'lallaabla',n:'Mosquée Lalla Abla (port)',c:'Mosquée',z:'Baie',d:'—',p:'—',h:'Aux heures de prière',t:"Mosquée récente au bord de l'eau, face au port de pêche, à côté de la marina.",e:'Parfaite pour maghrib pendant la promenade du soir.',q:'Mosquée Lalla Abla Tanger'},
 {id:'marche',n:'Marché du Grand Socco',c:'Achats',z:'Centre',d:'1 h',p:'Selon achats',h:'Le matin',t:"Poisson, olives, fruits de saison et les paysannes du Rif en chapeau à pompons qui vendent fromage frais, menthe et pain.",e:'Faites goûter les figues et le jben.',q:'Marché central Grand Socco Tanger'},
 {id:'mall',n:'Centres commerciaux climatisés',c:'Achats',z:'Baie',d:'2 h',p:'Selon achats',h:'Jusque tard le soir',t:"Tanger City Mall et Ibn Batouta Mall : supermarché, pharmacie, boutiques et jeux.",e:'Le bon plan quand le vent souffle trop fort.',q:'Tanger City Mall'}
];

const EXCURSIONS = [
 {id:'ouest',n:'Cap Spartel, grottes et Achakkar',k:'14 km',du:'½ journée',go:'Grand taxi avec attente, prix fixé avant de partir',x:35.79,y:-5.924,t:"Parc Perdicaris, phare, grottes d'Hercule, puis la plage jusqu'au coucher du soleil.",l:'Le meilleur premier tour.'},
 {id:'asilah',n:'Asilah',k:'45 km',du:'1 journée',go:'Train ou grand taxi, environ 45 min',x:35.465,y:-6.034,t:"Petite ville blanche de l'Atlantique : remparts portugais, murs peints par des artistes, poisson grillé et longues plages.",l:'Facile avec des enfants.'},
 {id:'chefchaouen',n:'Chefchaouen',k:'110 km',du:'1 longue journée, ou 1 nuit',go:'Bus CTM : 2 h 15 à 3 h, environ 9 € l’aller',x:35.171,y:-5.27,t:"La ville bleue du Rif : médina, place Outa el-Hammam, source de Ras el-Maa. Plus chaud que Tanger en journée.",l:'Réservez le bus dès que la date est fixée.'},
 {id:'tetouan',n:'Tétouan et Martil',k:'60 km',du:'1 journée',go:'Bus : environ 1 h, 30 à 40 DH',x:35.572,y:-5.372,t:"Médina andalouse classée à l'Unesco, la moins touristique du nord, puis baignade calme à Martil ou M'diq.",l:'Idéal pour les achats.'},
 {id:'akchour',n:"Cascades d'Akchour",k:'130 km',du:'1 journée',go:'Depuis Chefchaouen, taxi environ 45 min',x:35.238,y:-5.175,t:"Randonnée le long d'une rivière turquoise jusqu'aux petites cascades, puis au Pont de Dieu pour les bons marcheurs.",l:'Avec enfants : s’arrêter aux premiers bassins.'},
 {id:'ksar',n:'Ksar es-Seghir et Dalia',k:'35 à 50 km',du:'1 journée',go:'Grand taxi ou voiture',x:35.842,y:-5.559,t:"Côté Méditerranée : une petite forteresse au bord de l'eau et la plage de Dalia, face à Gibraltar.",l:'Eau claire, peu de services : emportez le repas.'},
 {id:'rabat',n:'Rabat en train Al Boraq',k:'250 km',du:'1 journée',go:'1 h 20 depuis Tanger Ville, 95 à 190 DH l’aller',t:"Le train à grande vitesse, puis la tour Hassan, la kasbah des Oudayas et la médina. Un train par heure environ.",l:'Le train est déjà une attraction.'}
];

const PLATS = [
 ['Kalinté','Flan de pois chiche cuit au four, vendu à la part. La spécialité de Tanger.'],
 ['Bissara','Soupe épaisse de fèves, huile d’olive et cumin. Le petit déjeuner du nord.'],
 ['Sardines et friture','Poisson du jour près du port, grillé ou frit.'],
 ['Pastilla','Feuilleté au poulet et aux amandes, ou aux fruits de mer.'],
 ['Couscous du vendredi','Servi surtout après la prière du vendredi.'],
 ['Tajine','De poisson, de kefta aux œufs, ou de poulet au citron confit. Doux pour les enfants.'],
 ['Jben et pain du Rif','Fromage frais de chèvre ou de vache avec miel ou olives.'],
 ['Msemen et baghrir','Crêpes du goûter, au miel ou au fromage.'],
 ['Jus d’avocat et fruits secs','Un repas à lui seul. Demandez-le sans glaçons.'],
 ['Thé à la menthe','Très sucré par défaut. Dites « chwiya d sekkar » pour peu de sucre.']
];

const PHRASES = [
 ['Saluer','Que la paix soit sur vous','السلام عليكم','as-salâmou ʿalaykoum'],
 ['Saluer','Comment ça va ?','لاباس عليك؟','labass ʿlik ?'],
 ['Saluer','Ça va, louange à Allah','لاباس، الحمد لله','labass, al-hamdou lillah'],
 ['Saluer','Merci','شكراً','choukran'],
 ['Saluer','Qu’Allah te bénisse (merci)','بارك الله فيك','bâraka Allahou fik'],
 ['Saluer','S’il te plaît','عافاك','ʿafak'],
 ['Saluer','Non merci','لا شكراً','la, choukran'],
 ['Saluer','Au revoir','بسلامة','b-slama'],
 ['Acheter','C’est combien ?','بشحال هذا؟','bchhal hada ?'],
 ['Acheter','C’est trop cher','غالي بزاف','ghali bezzaf'],
 ['Acheter','Baisse un peu le prix','نقص شوية','nqess chwiya'],
 ['Acheter','Je regarde seulement','غير كنشوف','ghir kanchouf'],
 ['Se déplacer','Mets le compteur, s’il te plaît','دير الكونتور عافاك','dir l-kountour, ʿafak'],
 ['Se déplacer','Emmène-moi à cette adresse','ديني لهاد العنوان','ddini l-had l-ʿounwan'],
 ['Se déplacer','Où est la mosquée ?','فين الجامع؟','fin l-jamaʿ ?'],
 ['Se déplacer','Arrête-toi ici','وقف هنا','wqef hna'],
 ['Se déplacer','À droite, à gauche, tout droit','على اليمين، على اليسار، نيشان','ʿla l-imin, ʿla l-isar, nichan'],
 ['Manger','L’addition, s’il te plaît','الحساب عافاك','l-hssab, ʿafak'],
 ['Manger','Sans piment','بلا حار','bla harr'],
 ['Manger','Une bouteille d’eau fermée','قرعة ديال الما مسدودة','qerʿa dyal l-ma mesdouda'],
 ['Manger','C’était délicieux','كان بنين','kan bnin'],
 ['Famille','Où sont les toilettes ?','فين الطواليط؟','fin t-toilett ?'],
 ['Famille','Mon enfant est malade','ولدي مريض','wldi mrid'],
 ['Famille','Il me faut un médecin','خصني طبيب','khessni tbib'],
 ['Famille','Où est la pharmacie ?','فين الفرمسيان؟','fin l-farmasyan ?'],
 ['Famille','Aidez-moi !','عاونوني!','ʿawnouni !']
];

const VOLS = [
 ['Transavia','Orly','Environ 13 vols directs par semaine'],
 ['Royal Air Maroc','Orly','Environ 4 vols directs par semaine'],
 ['Air France','Roissy CDG','Environ 6 vols directs par semaine'],
 ['Ryanair','Beauvais','Environ 4 vols directs par semaine']
];
const AEROPORTS = [
 ['Roissy CDG','Le plus proche','Environ 20 km en voiture. En transport : T4 vers Aulnay-sous-Bois, puis RER B.'],
 ['Orly','Le plus de vols directs','Environ 35 km en voiture. En transport : T4 puis RER vers Paris, puis métro 14.'],
 ['Beauvais','Souvent le billet le moins cher','Environ 90 km en voiture, parking payant. Les vols partent souvent très tôt : comptez le trajet dans le prix.']
];

/* Estimations de départ, en euros. Toutes modifiables dans la page. */
const BUDGET = [
 {id:'vol',n:'Vols aller-retour',u:'par personne',v:350,f:'p',i:'Fourchette relevée en décembre 2026 : 155 à 390 €. Plein juillet : vers 385 à 410 € constatés.'},
 {id:'bag',n:'Bagages en soute',u:'au total',v:150,f:'1',i:'Selon la compagnie et le nombre de valises.'},
 {id:'aer',n:'Trajet jusqu’à l’aéroport et parking',u:'au total',v:80,f:'1',i:'À zéro si un proche vous dépose.'},
 {id:'log',n:'Logement',u:'par nuit',v:75,f:'n',i:'Appartement pour cinq. Zéro si vous êtes en famille.'},
 {id:'rep',n:'Courses et repas',u:'par personne et par jour',v:12,f:'pj',i:'Cuisine à l’appartement et un repas dehors.'},
 {id:'tax',n:'Taxis et bus en ville',u:'par jour',v:14,f:'j',i:'Course de petit taxi : 10 à 35 DH en journée, et il en faut deux à cinq.'},
 {id:'exc',n:'Excursions et entrées',u:'par personne',v:60,f:'p',i:'Environ trois sorties à la journée.'},
 {id:'sim',n:'Internet mobile',u:'au total',v:50,f:'1',i:'Offres visiteurs locales dès 70 à 120 DH.'},
 {id:'cad',n:'Achats et cadeaux',u:'au total',v:200,f:'1',i:'Franchise au retour : 430 € par personne dès 15 ans, 150 € avant.'},
 {id:'div',n:'Imprévus',u:'% du total',v:10,f:'%',i:'Santé, changement de plan, petite casse.'}
];

/* j = jours avant le départ */
const ETAPES = [
 {id:'e1',j:200,n:'Contrôler tous les passeports',t:"Un passeport par personne, valable pendant tout le séjour. La carte d'identité seule est refusée. Un passeport fait avant 18 ans ne dure que 5 ans : vérifiez ceux des jeunes en premier."},
 {id:'e2',j:190,n:'Lancer les renouvellements',t:'Comptez environ 4 semaines après le rendez-vous en mairie, et les rendez-vous se remplissent avant l’été.'},
 {id:'e3',j:170,n:'Poser les congés',t:'Deux semaines en juillet : déposez la demande tôt.'},
 {id:'e4',j:165,n:'Acheter les vols',t:'Comparez Orly, Roissy et Beauvais, bagages inclus. Évitez les départs du samedi.'},
 {id:'e5',j:130,n:'Réserver le logement',t:'Cherchez l’annulation gratuite, la climatisation ou une bonne aération, et assez de couchages : idéalement trois chambres, ou deux et un salon.'},
 {id:'e6',j:60,n:'Vérifier les assurances',t:'Rapatriement et frais médicaux : regardez ce que couvrent la carte bancaire et la mutuelle.'},
 {id:'e7',j:45,n:'Voir médecin et pharmacien',t:'Vaccins habituels à jour, ordonnances, trousse de voyage.'},
 {id:'e8',j:30,n:'Réserver bus et train',t:'Chefchaouen et Al Boraq se remplissent en été.'},
 {id:'e9',j:15,n:'S’inscrire sur Ariane',t:'Service gratuit du ministère pour être alerté en cas de problème.'},
 {id:'e10',j:7,n:'Prévenir la banque, préparer les euros',t:'Vérifiez les plafonds et les frais hors zone euro.'},
 {id:'e11',j:3,n:'Faire les valises',t:'Pesez-les : les dépassements coûtent cher.'},
 {id:'e12',j:1,n:'S’enregistrer en ligne',t:'Cartes d’embarquement en capture d’écran, téléphones chargés, réveils réglés.'}
];

const LISTES = {
 'Papiers':["Passeport de chaque personne","Billets aller et retour","Adresse et téléphone du logement","Livret de famille (copie)","Autorisation de l'autre parent si un seul voyage","Attestation d'assurance et numéro d'assistance","Permis de conduire, et permis international si location","Carte bancaire et un peu d'euros en espèces","Photos des papiers sur le téléphone, hors ligne"],
 'Vêtements':["Tenues légères et couvrantes","Un gilet ou coupe-vent par personne","Maillots de bain et serviettes","Chaussures de marche et sandales","Chapeaux ou casquettes","Tenue pour la prière du vendredi","Tapis de prière de voyage","Sac pour le linge sale"],
 'Santé':["Traitements habituels et ordonnances","Paracétamol adapté à chacun","Solution de réhydratation orale","Pansements et désinfectant","Crème solaire indice 50","Anti-moustiques","Thermomètre","Carnets de santé des enfants"],
 'Enfants':["Goûters pour l'avion","Jeux, coloriages, écouteurs","Lingettes et gel pour les mains","Ballon et jeux de plage","Change complet en bagage cabine","Bracelet avec numéro de téléphone","Cahier de vacances"],
 'Ados et jeunes':["Écouteurs, chargeur et batterie","Films et musique téléchargés avant le départ","Données mobiles coupées hors Wi-Fi","Carte bancaire ou argent de poche en dirhams","Adresse du logement enregistrée dans le téléphone","Numéros des parents notés sur papier"],
 'Cabine':["Passeports et téléphones","Chargeurs et batterie externe (en cabine, pas en soute)","Médicaments indispensables","Un change par personne","Stylo","Liquides en flacons de 100 ml"],
 'Maison':["Couper l'eau et le gaz","Vider le réfrigérateur","Sortir les poubelles","Fermer volets et fenêtres","Confier un double des clés","Arroser ou confier les plantes","Débrancher les appareils"],
 'Retour':["Garder moins de 2 000 DH","Ni viande, ni fromage, ni lait dans les valises","Huile et miel bien emballés en soute","Tampon d'entrée vérifié dans chaque passeport","Vider la poubelle du logement","Enregistrement du vol retour"]
};

/* Programme type : [heure, activité, lieu éventuel] */
const JOURS = [
 {n:'Arrivée et installation',a:[['14:00','Arrivée, passeports tamponnés, dirhams et carte SIM à l’aéroport'],['16:00','Installation, courses et repos'],['18:30','Première promenade sur la corniche','marina']]},
 {n:'Médina et Kasbah',a:[['09:30','Grand Socco et marché','marche'],['10:30','Médina jusqu’à la Kasbah','medina'],['11:30','Musée de la Kasbah','kasbah'],['17:30','Thé au café Hafa','hafa']]},
 {n:'Journée plage',a:[['09:30','Plage municipale avant la chaleur','plage'],['13:30','Déjeuner et sieste'],['18:00','Glaces et jeux à la marina','marina']]},
 {n:'Cap Spartel et grottes',a:[['09:30','Parc Perdicaris','perdicaris'],['11:00','Phare du cap Spartel','spartel'],['14:00','Grottes d’Hercule','hercule'],['16:30','Plage d’Achakkar','achakkar']]},
 {n:'Journée tranquille',a:[['10:30','Terrasse des Paresseux et boulevard','canons'],['13:00','Repas en famille'],['17:30','Tombes phéniciennes','tombes']]},
 {n:'Asilah',a:[['08:30','Train ou taxi pour Asilah'],['10:00','Remparts et fresques'],['13:00','Poisson grillé'],['15:30','Plage, puis retour']]},
 {n:'Jardins et villa Harris',a:[['10:00','Villa Harris et son parc','harris'],['11:30','Cap Malabata','malabata'],['17:00','Jardins de la Mendoubia','grandsocco']]},
 {n:'Chefchaouen',a:[['07:00','Bus pour Chefchaouen'],['10:00','Médina bleue'],['13:30','Déjeuner place Outa el-Hammam'],['15:30','Source de Ras el-Maa, puis retour']]},
 {n:'Repos après la route',a:[['10:30','Matinée libre'],['17:00','Plage ou centre commercial','plage']]},
 {n:'Tétouan et Martil',a:[['08:30','Bus pour Tétouan'],['10:00','Médina andalouse et achats'],['14:00','Baignade à Martil'],['18:00','Retour']]},
 {n:'Sur les traces d’Ibn Battouta',a:[['10:00','Borj en-Naam','batouta'],['11:30','Légation américaine','legation'],['18:00','Corniche','marina']]},
 {n:'Côte méditerranéenne',a:[['09:30','Ksar es-Seghir'],['11:30','Plage de Dalia et pique-nique'],['17:00','Retour']]},
 {n:'Rabat ou journée libre',a:[['08:00','Al Boraq pour Rabat, ou grasse matinée'],['10:00','Tour Hassan et kasbah des Oudayas'],['18:00','Retour']]},
 {n:'Cadeaux et dernière soirée',a:[['10:00','Derniers achats en médina','medina'],['17:00','Valises et pesée'],['19:00','Dernier coucher de soleil','hafa']]}
];
const RETOUR = {n:'Retour à Clichy-sous-Bois',a:[['09:00','Rangement et clés du logement'],['11:00','Taxi pour l’aéroport, 3 h avant le vol'],['14:00','Vol retour (avancez votre montre de 2 h)']]};

const PRATIQUE = [
 ['Heure','Le Maroc est revenu à l’heure GMT le 20 septembre 2026. En juillet 2027, il sera donc 2 heures de moins qu’à Clichy. Beaucoup de sites affichent encore l’ancienne heure : contrôlez aussi celle du téléphone à l’arrivée.'],
 ['Passeport','Valable pour tout le séjour, pour chaque enfant aussi. Séjour limité à 90 jours. Avant de quitter le guichet, vérifiez le tampon et le numéro d’entrée. Gardez le billet retour à portée de main.'],
 ['Mineurs','Avec ses deux parents, un mineur n’a besoin que de son passeport. Avec un seul parent, emportez le livret de famille. Si la mère voyage seule avec eux, une autorisation du père est recommandée. Avec un tiers, il faut une autorisation parentale légalisée.'],
 ['Argent','1 € vaut environ 11 DH (17 décembre 2026). Changez une petite somme à l’aéroport et le reste en ville. Beaucoup de commerces ne prennent que les espèces. Déclarez les sommes à partir de 100 000 DH à l’entrée au Maroc, et de 10 000 € à la douane française.'],
 ['De l’aéroport à la ville','12 à 14 km. Taxi : autour de 100 DH de jour et 150 DH la nuit, à confirmer avant de monter. Bus ALSA vers la gare Tanger Ville : 40 DH par personne, environ un par heure, horaires variables.'],
 ['Taxis en ville','Petit taxi : trois passagers au plus, au compteur, majoré de 50 % la nuit. À cinq, prenez deux petits taxis avec un adulte dans chacun, ou un grand taxi, qui a six places. Les rehausseurs sont rares : apportez-en un si besoin.'],
 ['Internet','Le Maroc est hors Union européenne : coupez les données à l’atterrissage. Cartes et eSIM visiteurs chez Maroc Telecom dès 70 DH, Orange et inwi dès 120 DH, avec le passeport.'],
 ['Climat','En juillet : 20 à 27 °C en moyenne, mer vers 23 °C, presque jamais de pluie. Le chergui, vent d’est, peut souffler fort plusieurs jours : prévoyez une activité abritée.'],
 ['Santé','Eau en bouteille fermée, surtout pour le plus jeune. Fruits lavés ou pelés. Les pharmacies affichent en vitrine la pharmacie de garde. Gardez toutes les factures pour les remboursements.'],
 ['Sécurité','Téléphone et sac devant soi en médina. Refusez poliment les guides improvisés. Fixez le prix avant tout service. Le soir, restez sur les axes animés.'],
 ['Interdits','Drones interdits sans autorisation : ils peuvent être saisis à l’aéroport. Ne photographiez ni policiers, ni militaires, ni bâtiments officiels, et demandez avant de photographier quelqu’un.'],
 ['Douane au retour','Franchise de 430 € par personne en avion, 150 € pour les moins de 15 ans. Viande et produits laitiers interdits. Les fruits et plantes demandent un certificat.']
];

const URGENCES = [
 ['Police en ville','19'],['Gendarmerie hors ville','177'],['Pompiers et ambulance','15'],['Urgence médicale (SAMU)','141'],['Urgences depuis un mobile','112']
];

const SOURCES = [
 ['France Diplomatie, entrée et séjour au Maroc','https://diplomatie.gouv.fr/fr/information-par-pays/maroc/conseils-aux-voyageurs-entree-sejour'],
 ['Retour du Maroc à GMT (Médias24)','https://medias24.com/2026/09/04/retour-a-lheure-gmt-au-maroc-ce-qui-va-changer-a-partir-du-20-septembre-1748799/'],
 ['Horaires de prière de Tanger','https://www.annuaire-gratuit.ma/horaires-prieres-tanger-v48.html'],
 ['Vols Paris – Tanger','https://www.google.com/travel/flights/flights-from-paris-to-tangier.html?gl=FR&hl=fr'],
 ['Vacances scolaires 2026-2027','https://www.service-public.gouv.fr/particuliers/actualites/a15047'],
 ['Musée de la Kasbah','https://www.vanupied.com/maroc/guide-tanger/musees-de-la-kasbah-a-tanger.html'],
 ['Grottes d’Hercule','https://tourguidetanger.com/fr/blog/grottes-d-hercule/'],
 ['Bus de l’aéroport','https://philipmallis.com/2025/08/06/how-to-use-the-tangier-airport-bus/'],
 ['Trains marocains','https://www.seat61.com/train-travel-in-morocco.htm'],
 ['Douane française','https://www.douane.gouv.fr/dossier/voyagez-en-toute-tranquillite'],
 ['Climat de Tanger','https://www.climatsetvoyages.com/climat/maroc/tanger']
];

const VILLES = {Tanger:[35.7673,-5.7998],Asilah:[35.465,-6.034],Chefchaouen:[35.171,-5.27],'Tétouan':[35.572,-5.372],Rabat:[34.02,-6.84]};
