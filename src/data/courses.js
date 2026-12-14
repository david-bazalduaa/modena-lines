/* ============================================================
   MASTER COURSES REGISTRY & ON-DEMAND LAZY-LOADED SUB-MODULES
   55 Individual Repertoires | 154 Sub-Courses | 3,511 Lines
   Initial bundle carries lightweight metadata + pre-indexed
   search & line IDs; full move/annotation modules load on demand.
   ============================================================ */

const LINE_MODULE_LOADERS = {
  "./lines/alapin-sicilian.js": () => import("./lines/alapin-sicilian.js"),
  "./lines/albin-countergambit.js": () => import("./lines/albin-countergambit.js"),
  "./lines/alekhine-defense.js": () => import("./lines/alekhine-defense.js"),
  "./lines/alien-gambit.js": () => import("./lines/alien-gambit.js"),
  "./lines/benoni-defense.js": () => import("./lines/benoni-defense.js"),
  "./lines/bishops-opening.js": () => import("./lines/bishops-opening.js"),
  "./lines/black-e4-e5.js": () => import("./lines/black-e4-e5.js"),
  "./lines/budapest-gambit.js": () => import("./lines/budapest-gambit.js"),
  "./lines/caro-kann.js": () => import("./lines/caro-kann.js"),
  "./lines/catalan-opening.js": () => import("./lines/catalan-opening.js"),
  "./lines/center-game.js": () => import("./lines/center-game.js"),
  "./lines/counter-caro-kann.js": () => import("./lines/counter-caro-kann.js"),
  "./lines/counter-french.js": () => import("./lines/counter-french.js"),
  "./lines/counter-london.js": () => import("./lines/counter-london.js"),
  "./lines/counter-scandinavian.js": () => import("./lines/counter-scandinavian.js"),
  "./lines/counter-vienna.js": () => import("./lines/counter-vienna.js"),
  "./lines/d4-repertoire.js": () => import("./lines/d4-repertoire.js"),
  "./lines/danish-gambit.js": () => import("./lines/danish-gambit.js"),
  "./lines/english-opening.js": () => import("./lines/english-opening.js"),
  "./lines/englund-gambit.js": () => import("./lines/englund-gambit.js"),
  "./lines/french-defense.js": () => import("./lines/french-defense.js"),
  "./lines/fried-liver-attack.js": () => import("./lines/fried-liver-attack.js"),
  "./lines/goring-gambit.js": () => import("./lines/goring-gambit.js"),
  "./lines/grand-prix-attack.js": () => import("./lines/grand-prix-attack.js"),
  "./lines/grunfeld-defense.js": () => import("./lines/grunfeld-defense.js"),
  "./lines/halloween-gambit.js": () => import("./lines/halloween-gambit.js"),
  "./lines/italian-evans.js": () => import("./lines/italian-evans.js"),
  "./lines/italian-giuoco.js": () => import("./lines/italian-giuoco.js"),
  "./lines/italian-pianissimo.js": () => import("./lines/italian-pianissimo.js"),
  "./lines/italian-two-knights.js": () => import("./lines/italian-two-knights.js"),
  "./lines/jobava-london.js": () => import("./lines/jobava-london.js"),
  "./lines/kings-gambit.js": () => import("./lines/kings-gambit.js"),
  "./lines/kings-indian-defense.js": () => import("./lines/kings-indian-defense.js"),
  "./lines/london-system.js": () => import("./lines/london-system.js"),
  "./lines/moscow-variation.js": () => import("./lines/moscow-variation.js"),
  "./lines/nimzo-larsen-attack.js": () => import("./lines/nimzo-larsen-attack.js"),
  "./lines/petroff-defense.js": () => import("./lines/petroff-defense.js"),
  "./lines/ponziani-opening.js": () => import("./lines/ponziani-opening.js"),
  "./lines/queens-gambit-accepted.js": () => import("./lines/queens-gambit-accepted.js"),
  "./lines/queens-gambit-declined.js": () => import("./lines/queens-gambit-declined.js"),
  "./lines/queens-gambit.js": () => import("./lines/queens-gambit.js"),
  "./lines/reti-opening.js": () => import("./lines/reti-opening.js"),
  "./lines/rousseau-gambit.js": () => import("./lines/rousseau-gambit.js"),
  "./lines/ruy-lopez.js": () => import("./lines/ruy-lopez.js"),
  "./lines/scandinavian-defense.js": () => import("./lines/scandinavian-defense.js"),
  "./lines/scotch-gambit.js": () => import("./lines/scotch-gambit.js"),
  "./lines/scotch-game.js": () => import("./lines/scotch-game.js"),
  "./lines/sicilian-defense.js": () => import("./lines/sicilian-defense.js"),
  "./lines/smith-morra-gambit.js": () => import("./lines/smith-morra-gambit.js"),
  "./lines/spanish-four-knights.js": () => import("./lines/spanish-four-knights.js"),
  "./lines/stafford-gambit.js": () => import("./lines/stafford-gambit.js"),
  "./lines/tarrasch-defense.js": () => import("./lines/tarrasch-defense.js"),
  "./lines/traxler-counterattack.js": () => import("./lines/traxler-counterattack.js"),
  "./lines/trompowsky-attack.js": () => import("./lines/trompowsky-attack.js"),
  "./lines/vienna-gambit.js": () => import("./lines/vienna-gambit.js"),
  "./lines/vienna-game.js": () => import("./lines/vienna-game.js"),
  "./lines/zukertort-opening.js": () => import("./lines/zukertort-opening.js")
};

const loadedModulesCache = new Map();

/**
 * Loads and caches a single opening line module on demand via dynamic import().
 * Deduplicates concurrent requests to the same module.
 * @param {string} modulePath
 * @returns {Promise<Object>}
 */
function loadLineModule(modulePath) {
  if (!modulePath || !LINE_MODULE_LOADERS[modulePath]) {
    return Promise.resolve({});
  }
  if (!loadedModulesCache.has(modulePath)) {
    const promise = LINE_MODULE_LOADERS[modulePath]().catch((err) => {
      loadedModulesCache.delete(modulePath);
      console.error('[Courses] Failed to lazy-load module:', modulePath, err);
      throw err;
    });
    loadedModulesCache.set(modulePath, promise);
  }
  return loadedModulesCache.get(modulePath);
}

export const COURSES = [
  {
    id: "italian-game",
    title: "The Italian Game",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 (197 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "A classic 1. e4 e5 repertoire built around c3-d4 center strikes, sharp Ng5 Two Knights attacks, Evans Gambit sacrifices, and decisive sideline punishments.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    lineCount: 197,
    searchIndex: "the italian game 1. e4 e5 2. nf3 nc6 3. bc4 197 repertoire lines 1. e4 openings a classic 1. e4 e5 repertoire built around c3-d4 center strikes sharp ng5 two knights attacks evans gambit sacrifices and decisive sideline punishments. italian game giuoco piano center attack 1. e4 e5 2. nf3 nc6 3. bc4 bc5 4. c3 89 variations main line classical center strike fighting for central dominance with c3 and d4 against 3... bc5. pin castle attack mate sacrifice checkmate fork gambit evans italian game two knights defense 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 70 variations sharp attack aggressive tactical play against 3... nf6 featuring 4. ng5 attacks polerio mainlines and 4. d4 central breaks. italian game hungarian rousseau sidelines 1. e4 e5 2. nf3 nc6 3. bc4 38 variations sideline refutation punish black sidelines on move 3 including the hungarian 3... be7 rousseau 3... f5 3... d6 3... h6 and 3... nd4. bxd2 bxd2+ qxd2 qe7+ kf1 d5 ne4 nxc5 bb6 nc3 bg4 o-o nxe5+ ke8 qh5+ ng4 h3 nxd2 bb5 na5 bd3 a3 dxe5 qxd8+ ne5 nxe5 qe2 nxe4 qd5 b4 qe7 ne7 ba5 exd5 ke6 qh5 nc5 qa4+ bg5 bxf7+ exd6 re1 be6 nd6 bb3 bf6 ba2 kf8 nxg5 nxh7 re5 nde4 nd2 mating qe1+ rc1 bb4 bxb4 qxg7 cxd4 bxd4 nxd4 dxc6 bb5+ kd7 qe4 qa5 qd4 qxc4 nfe4 nxf7 bd7 rook bf5 10...ne7 nxc3 bxc3 bd2 nbxd2 bxb2 nbd2 qc2 ng8 qb3 qf7+ be3 rad1 bxc6 nc4 qxe5 rfe1 qf3+ bxd5 nxc2 ba4 bxd5+ nxd5 d3 bxg5+ nf5 nge4 ne3 qh3 b5 ne6 bxe6 ng3 nb4 ke7 qxa8 rf8 qxe5+ qf6 qd1 bd6 nxf6+ exd4 qe4+ bd5 qc7 qf3 bxd7 bxe4 qd3 nf4 qg3 nd5 queen's assault bf4 nxc6 qxd8 nxd8+ kh8 nf7+ exf6 bb4+ nh5 nxf2 qxf7# qxd1+ nxd1 qf7# qxh7# exd6+ qxd4 bxf3 qxf3 bh5 qd6 queen slide spear nh4 b6",
    subCourses: [
      {
        id: "italian-giuoco-piano",
        courseId: "italian-game",
        side: "white",
        title: "Italian Game – Giuoco Piano & Center Attack",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 (89 Variations)",
        category: "Main Line",
        description: "Classical center strike fighting for central dominance with c3 and d4 against 3... Bc5.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4",
        lineCount: 89,
        lineIds: ["italian-giuoco-piano-01","italian-giuoco-piano-02","italian-giuoco-piano-03","italian-giuoco-piano-04","italian-giuoco-piano-05","italian-giuoco-piano-06","italian-giuoco-piano-07","italian-giuoco-piano-08","italian-giuoco-piano-09","italian-giuoco-piano-10","italian-giuoco-piano-11","italian-giuoco-piano-12","italian-giuoco-piano-13","italian-giuoco-piano-14","italian-giuoco-piano-15","italian-giuoco-piano-16","italian-giuoco-piano-17","italian-giuoco-piano-18","italian-giuoco-piano-19","italian-giuoco-piano-20","italian-giuoco-piano-21","italian-giuoco-piano-22","italian-giuoco-piano-23","italian-giuoco-piano-24","italian-giuoco-piano-25","italian-giuoco-piano-26","italian-giuoco-piano-27","italian-giuoco-piano-28","italian-giuoco-piano-29","italian-giuoco-piano-30","italian-giuoco-piano-31","italian-giuoco-piano-32","italian-giuoco-piano-33","italian-giuoco-piano-34","italian-giuoco-piano-35","italian-giuoco-piano-36","italian-giuoco-piano-37","italian-giuoco-piano-38","italian-giuoco-piano-39","italian-giuoco-piano-40","italian-giuoco-piano-41","italian-giuoco-piano-42","italian-giuoco-piano-43","italian-giuoco-piano-44","italian-giuoco-piano-45","italian-giuoco-piano-46","italian-giuoco-piano-47","italian-giuoco-piano-48","italian-giuoco-piano-49","italian-giuoco-piano-50","italian-giuoco-piano-51","italian-giuoco-piano-52","italian-giuoco-piano-53","italian-giuoco-piano-54","italian-giuoco-piano-55","italian-giuoco-piano-56","italian-giuoco-piano-57","italian-giuoco-piano-58","italian-giuoco-piano-59","italian-giuoco-piano-60","italian-giuoco-piano-61","italian-giuoco-piano-62","italian-giuoco-piano-63","italian-giuoco-piano-64","italian-giuoco-piano-65","italian-giuoco-piano-66","italian-giuoco-piano-67","italian-giuoco-piano-68","italian-giuoco-piano-69","italian-giuoco-piano-70","italian-giuoco-piano-71","italian-giuoco-piano-72","italian-giuoco-piano-73","italian-giuoco-piano-74","italian-giuoco-piano-75","italian-giuoco-piano-76","italian-giuoco-piano-77","italian-giuoco-piano-78","italian-giuoco-piano-79","italian-giuoco-piano-80","italian-giuoco-piano-81","italian-giuoco-piano-82","italian-giuoco-piano-83","italian-giuoco-piano-84","italian-giuoco-piano-85","italian-giuoco-piano-86","italian-giuoco-piano-87","italian-giuoco-piano-88","italian-giuoco-piano-89"],
        _module: "./lines/italian-giuoco.js",
        _export: "giuocoPianoLines",
        lines: []
      },
      {
        id: "italian-two-knights",
        courseId: "italian-game",
        side: "white",
        title: "Italian Game – Two Knights Defense",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 (70 Variations)",
        category: "Sharp Attack",
        description: "Aggressive tactical play against 3... Nf6 featuring 4. Ng5 attacks, Polerio mainlines, and 4. d4 central breaks.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        lineCount: 70,
        lineIds: ["italian-two-knights-01","italian-two-knights-02","italian-two-knights-03","italian-two-knights-04","italian-two-knights-05","italian-two-knights-06","italian-two-knights-07","italian-two-knights-08","italian-two-knights-09","italian-two-knights-10","italian-two-knights-11","italian-two-knights-12","italian-two-knights-13","italian-two-knights-14","italian-two-knights-15","italian-two-knights-16","italian-two-knights-17","italian-two-knights-18","italian-two-knights-19","italian-two-knights-20","italian-two-knights-21","italian-two-knights-22","italian-two-knights-23","italian-two-knights-24","italian-two-knights-25","italian-two-knights-26","italian-two-knights-27","italian-two-knights-28","italian-two-knights-29","italian-two-knights-30","italian-two-knights-31","italian-two-knights-32","italian-two-knights-33","italian-two-knights-34","italian-two-knights-35","italian-two-knights-36","italian-two-knights-37","italian-two-knights-38","italian-two-knights-39","italian-two-knights-40","italian-two-knights-41","italian-two-knights-42","italian-two-knights-43","italian-two-knights-44","italian-two-knights-45","italian-two-knights-46","italian-two-knights-47","italian-two-knights-48","italian-two-knights-49","italian-two-knights-50","italian-two-knights-51","italian-two-knights-52","italian-two-knights-53","italian-two-knights-54","italian-two-knights-55","italian-two-knights-56","italian-two-knights-57","italian-two-knights-58","italian-two-knights-59","italian-two-knights-60","italian-two-knights-61","italian-two-knights-62","italian-two-knights-63","italian-two-knights-64","italian-two-knights-65","italian-two-knights-66","italian-two-knights-67","italian-two-knights-68","italian-two-knights-69","italian-two-knights-70"],
        _module: "./lines/italian-two-knights.js",
        _export: "twoKnightsLines",
        lines: []
      },
      {
        id: "italian-pianissimo",
        courseId: "italian-game",
        side: "white",
        title: "Italian Game – Hungarian, Rousseau & Sidelines",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 (38 Variations)",
        category: "Sideline Refutation",
        description: "Punish Black sidelines on move 3 including the Hungarian (3... Be7), Rousseau (3... f5), 3... d6, 3... h6, and 3... Nd4.",
        previewFEN: "r1bqk1nr/ppppbppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        lineCount: 38,
        lineIds: ["italian-pianissimo-01","italian-pianissimo-02","italian-pianissimo-03","italian-pianissimo-04","italian-pianissimo-05","italian-pianissimo-06","italian-pianissimo-07","italian-pianissimo-08","italian-pianissimo-09","italian-pianissimo-10","italian-pianissimo-11","italian-pianissimo-12","italian-pianissimo-13","italian-pianissimo-14","italian-pianissimo-15","italian-pianissimo-16","italian-pianissimo-17","italian-pianissimo-18","italian-pianissimo-19","italian-pianissimo-20","italian-pianissimo-21","italian-pianissimo-22","italian-pianissimo-23","italian-pianissimo-24","italian-pianissimo-25","italian-pianissimo-26","italian-pianissimo-27","italian-pianissimo-28","italian-pianissimo-29","italian-pianissimo-30","italian-pianissimo-31","italian-pianissimo-32","italian-pianissimo-33","italian-pianissimo-34","italian-pianissimo-35","italian-pianissimo-36","italian-pianissimo-37","italian-pianissimo-38"],
        _module: "./lines/italian-pianissimo.js",
        _export: "pianissimoLines",
        lines: []
      }
    ]
  },
  {
    id: "ruy-lopez",
    title: "Ruy Lopez",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5 (214 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "A practical, aggressive Spanish repertoire built around early d4 breaks, classical Morphy battles, Berlin endgames, and sharp sideline refutations.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    lineCount: 214,
    searchIndex: "ruy lopez 1. e4 e5 2. nf3 nc6 3. bb5 214 repertoire lines 1. e4 openings a practical aggressive spanish repertoire built around early d4 breaks classical morphy battles berlin endgames and sharp sideline refutations. ruy lopez 3...a6 system 1. e4 e5 2. nf3 nc6 3. bb5 a6 4. ba4 76 variations main line complete repertoire coverage after 3...a6 building active piece play and precise tactical follow-ups. mate pin castle attack trap punish checkmate ruy lopez 3...nf6 system 1. e4 e5 2. nf3 nc6 3. bb5 nf6 70 variations complete repertoire coverage after 3...nf6 building active piece play and precise tactical follow-ups. defense berlin fork ruy lopez 3...d6 system 1. e4 e5 2. nf3 nc6 3. bb5 d6 4. d4 33 variations complete repertoire coverage after 3...d6 building active piece play and precise tactical follow-ups. endgame ruy lopez sidelines deviations 1. e4 e5 2. nf3 nc6 3. bb5 bc5 35 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the ruy lopez. na3 qd7 be3 ne6 bxf5 nxe7+ qxe7 qxd5 nf5 nxa4 nxg7+ o-o qg4 bb3 be7 c3 nxe5 nxe4 nxf7 ng5 rxa8 qxa8 nc3 qe2 d5 c4 b4 ne4 nxd4 qxd4 nd5 bd7 bxc6 bxc6+ axb5 dxe5 h3 bh5 mating a5 bg4 ng4 nxb3 axb3 bxa8 fxe4 bxa4 qxe4 na5 bxf3 qxf3 exd4 nd4 bd5 bd6 nd3 bb7 qe5+ qh5 qd5 re1 nde7 qf3 exd5 qxa4 bd2 qxd8+ kxd8 qe7 ne5 f4 bxd5 bh6 qh5+ g6 rxe5+ bc4 f5 nxc6 nh6+ be6 bxf7+ cxd5 nce7 bg5 exd6 kf8 nb6 nxd5 8...o-o nc5 ng6 bf5 bxc2 nxc2 bc2 rook smash bust cxd4 qxb2 n1c3 dxc5 nf2+ rxf2 bxf2+ dxc6 nf3+ rd8 bd3 nb5 qf4 exf6 bf4 qxg2 rhg1 qc3 qd6 qd8 rhe1 pawn heist nh5 qd3 qf6 nd2 o-o-o qxa7 bxc3+ bxc3 qxd7 ne8 nxf7+ 8...nf6 bxd4 rf1 be2 bb4+ qh4+ kg1 qg5 bishop ba5+ nbd2 kf1 cxd7+ qxa8+ kxd7 qxb4 d3 ne7 nge7 exf5",
    subCourses: [
      {
        id: "ruy-lopez-3-a6",
        courseId: "ruy-lopez",
        side: "white",
        title: "Ruy Lopez – 3...a6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 (76 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...a6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
        lineCount: 76,
        lineIds: ["ruy-lopez-3-a6-01","ruy-lopez-3-a6-02","ruy-lopez-3-a6-03","ruy-lopez-3-a6-04","ruy-lopez-3-a6-05","ruy-lopez-3-a6-06","ruy-lopez-3-a6-07","ruy-lopez-3-a6-08","ruy-lopez-3-a6-09","ruy-lopez-3-a6-10","ruy-lopez-3-a6-11","ruy-lopez-3-a6-12","ruy-lopez-3-a6-13","ruy-lopez-3-a6-14","ruy-lopez-3-a6-15","ruy-lopez-3-a6-16","ruy-lopez-3-a6-17","ruy-lopez-3-a6-18","ruy-lopez-3-a6-19","ruy-lopez-3-a6-20","ruy-lopez-3-a6-21","ruy-lopez-3-a6-22","ruy-lopez-3-a6-23","ruy-lopez-3-a6-24","ruy-lopez-3-a6-25","ruy-lopez-3-a6-26","ruy-lopez-3-a6-27","ruy-lopez-3-a6-28","ruy-lopez-3-a6-29","ruy-lopez-3-a6-30","ruy-lopez-3-a6-31","ruy-lopez-3-a6-32","ruy-lopez-3-a6-33","ruy-lopez-3-a6-34","ruy-lopez-3-a6-35","ruy-lopez-3-a6-36","ruy-lopez-3-a6-37","ruy-lopez-3-a6-38","ruy-lopez-3-a6-39","ruy-lopez-3-a6-40","ruy-lopez-3-a6-41","ruy-lopez-3-a6-42","ruy-lopez-3-a6-43","ruy-lopez-3-a6-44","ruy-lopez-3-a6-45","ruy-lopez-3-a6-46","ruy-lopez-3-a6-47","ruy-lopez-3-a6-48","ruy-lopez-3-a6-49","ruy-lopez-3-a6-50","ruy-lopez-3-a6-51","ruy-lopez-3-a6-52","ruy-lopez-3-a6-53","ruy-lopez-3-a6-54","ruy-lopez-3-a6-55","ruy-lopez-3-a6-56","ruy-lopez-3-a6-57","ruy-lopez-3-a6-58","ruy-lopez-3-a6-59","ruy-lopez-3-a6-60","ruy-lopez-3-a6-61","ruy-lopez-3-a6-62","ruy-lopez-3-a6-63","ruy-lopez-3-a6-64","ruy-lopez-3-a6-65","ruy-lopez-3-a6-66","ruy-lopez-3-a6-67","ruy-lopez-3-a6-68","ruy-lopez-3-a6-69","ruy-lopez-3-a6-70","ruy-lopez-3-a6-71","ruy-lopez-3-a6-72","ruy-lopez-3-a6-73","ruy-lopez-3-a6-74","ruy-lopez-3-a6-75","ruy-lopez-3-a6-76"],
        _module: "./lines/ruy-lopez.js",
        _export: "ruyLopezSub1Lines",
        lines: []
      },
      {
        id: "ruy-lopez-3-nf6",
        courseId: "ruy-lopez",
        side: "white",
        title: "Ruy Lopez – 3...Nf6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 (70 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 3...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        lineCount: 70,
        lineIds: ["ruy-lopez-3-nf6-01","ruy-lopez-3-nf6-02","ruy-lopez-3-nf6-03","ruy-lopez-3-nf6-04","ruy-lopez-3-nf6-05","ruy-lopez-3-nf6-06","ruy-lopez-3-nf6-07","ruy-lopez-3-nf6-08","ruy-lopez-3-nf6-09","ruy-lopez-3-nf6-10","ruy-lopez-3-nf6-11","ruy-lopez-3-nf6-12","ruy-lopez-3-nf6-13","ruy-lopez-3-nf6-14","ruy-lopez-3-nf6-15","ruy-lopez-3-nf6-16","ruy-lopez-3-nf6-17","ruy-lopez-3-nf6-18","ruy-lopez-3-nf6-19","ruy-lopez-3-nf6-20","ruy-lopez-3-nf6-21","ruy-lopez-3-nf6-22","ruy-lopez-3-nf6-23","ruy-lopez-3-nf6-24","ruy-lopez-3-nf6-25","ruy-lopez-3-nf6-26","ruy-lopez-3-nf6-27","ruy-lopez-3-nf6-28","ruy-lopez-3-nf6-29","ruy-lopez-3-nf6-30","ruy-lopez-3-nf6-31","ruy-lopez-3-nf6-32","ruy-lopez-3-nf6-33","ruy-lopez-3-nf6-34","ruy-lopez-3-nf6-35","ruy-lopez-3-nf6-36","ruy-lopez-3-nf6-37","ruy-lopez-3-nf6-38","ruy-lopez-3-nf6-39","ruy-lopez-3-nf6-40","ruy-lopez-3-nf6-41","ruy-lopez-3-nf6-42","ruy-lopez-3-nf6-43","ruy-lopez-3-nf6-44","ruy-lopez-3-nf6-45","ruy-lopez-3-nf6-46","ruy-lopez-3-nf6-47","ruy-lopez-3-nf6-48","ruy-lopez-3-nf6-49","ruy-lopez-3-nf6-50","ruy-lopez-3-nf6-51","ruy-lopez-3-nf6-52","ruy-lopez-3-nf6-53","ruy-lopez-3-nf6-54","ruy-lopez-3-nf6-55","ruy-lopez-3-nf6-56","ruy-lopez-3-nf6-57","ruy-lopez-3-nf6-58","ruy-lopez-3-nf6-59","ruy-lopez-3-nf6-60","ruy-lopez-3-nf6-61","ruy-lopez-3-nf6-62","ruy-lopez-3-nf6-63","ruy-lopez-3-nf6-64","ruy-lopez-3-nf6-65","ruy-lopez-3-nf6-66","ruy-lopez-3-nf6-67","ruy-lopez-3-nf6-68","ruy-lopez-3-nf6-69","ruy-lopez-3-nf6-70"],
        _module: "./lines/ruy-lopez.js",
        _export: "ruyLopezSub2Lines",
        lines: []
      },
      {
        id: "ruy-lopez-3-d6",
        courseId: "ruy-lopez",
        side: "white",
        title: "Ruy Lopez – 3...d6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. d4 (33 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 3...d6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
        lineCount: 33,
        lineIds: ["ruy-lopez-3-d6-01","ruy-lopez-3-d6-02","ruy-lopez-3-d6-03","ruy-lopez-3-d6-04","ruy-lopez-3-d6-05","ruy-lopez-3-d6-06","ruy-lopez-3-d6-07","ruy-lopez-3-d6-08","ruy-lopez-3-d6-09","ruy-lopez-3-d6-10","ruy-lopez-3-d6-11","ruy-lopez-3-d6-12","ruy-lopez-3-d6-13","ruy-lopez-3-d6-14","ruy-lopez-3-d6-15","ruy-lopez-3-d6-16","ruy-lopez-3-d6-17","ruy-lopez-3-d6-18","ruy-lopez-3-d6-19","ruy-lopez-3-d6-20","ruy-lopez-3-d6-21","ruy-lopez-3-d6-22","ruy-lopez-3-d6-23","ruy-lopez-3-d6-24","ruy-lopez-3-d6-25","ruy-lopez-3-d6-26","ruy-lopez-3-d6-27","ruy-lopez-3-d6-28","ruy-lopez-3-d6-29","ruy-lopez-3-d6-30","ruy-lopez-3-d6-31","ruy-lopez-3-d6-32","ruy-lopez-3-d6-33"],
        _module: "./lines/ruy-lopez.js",
        _export: "ruyLopezSub3Lines",
        lines: []
      },
      {
        id: "ruy-lopez-sidelines",
        courseId: "ruy-lopez",
        side: "white",
        title: "Ruy Lopez – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5 Bc5 (35 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Ruy Lopez.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/1Bb1p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        lineCount: 35,
        lineIds: ["ruy-lopez-sidelines-01","ruy-lopez-sidelines-02","ruy-lopez-sidelines-03","ruy-lopez-sidelines-04","ruy-lopez-sidelines-05","ruy-lopez-sidelines-06","ruy-lopez-sidelines-07","ruy-lopez-sidelines-08","ruy-lopez-sidelines-09","ruy-lopez-sidelines-10","ruy-lopez-sidelines-11","ruy-lopez-sidelines-12","ruy-lopez-sidelines-13","ruy-lopez-sidelines-14","ruy-lopez-sidelines-15","ruy-lopez-sidelines-16","ruy-lopez-sidelines-17","ruy-lopez-sidelines-18","ruy-lopez-sidelines-19","ruy-lopez-sidelines-20","ruy-lopez-sidelines-21","ruy-lopez-sidelines-22","ruy-lopez-sidelines-23","ruy-lopez-sidelines-24","ruy-lopez-sidelines-25","ruy-lopez-sidelines-26","ruy-lopez-sidelines-27","ruy-lopez-sidelines-28","ruy-lopez-sidelines-29","ruy-lopez-sidelines-30","ruy-lopez-sidelines-31","ruy-lopez-sidelines-32","ruy-lopez-sidelines-33","ruy-lopez-sidelines-34","ruy-lopez-sidelines-35"],
        _module: "./lines/ruy-lopez.js",
        _export: "ruyLopezSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "london-system",
    title: "London System",
    subtitle: "1. d4 d5 2. Bf4 (64 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Solid, reliable 1. d4 and 2. Bf4 structure with clear piece placement and dangerous kingside attacking potential.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2",
    lineCount: 64,
    searchIndex: "london system 1. d4 d5 2. bf4 64 repertoire lines 1. d4 openings solid reliable 1. d4 and 2. bf4 structure with clear piece placement and dangerous kingside attacking potential. london system 2...e6 system 1. d4 d5 2. bf4 e6 3. e3 13 variations main line complete repertoire coverage after 2...e6 building active piece play and precise tactical follow-ups. pin attack london system 2...c5 system 1. d4 d5 2. bf4 c5 3. e3 11 variations complete repertoire coverage after 2...c5 building active piece play and precise tactical follow-ups. punish counterattack trap london system 2...nc6 system 1. d4 d5 2. bf4 nc6 3. e3 10 variations complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. sacrifice london system sidelines deviations 1. d4 d5 2. bf4 nf6 30 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the london system. nf3 c4 bd6 bg3 ngf3 nbd2 c3 cxd4 exd4 a6 nd2 qb6 qc2 hxg3 h6 be7 h3 dxc5 bg4 5...cxd4 bf5 bd3 bb5 nxd4 nb4 qa4+ nc3 bxg3 bb4+ bb4 g6 qb3 5...c6 b6 cxd5 b5 a4 axb3 nd7 b4 na6 e5 dxe5 g5 be5",
    subCourses: [
      {
        id: "london-system-2-e6",
        courseId: "london-system",
        side: "white",
        title: "London System – 2...e6 System",
        subtitle: "1. d4 d5 2. Bf4 e6 3. e3 (13 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...e6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 13,
        lineIds: ["london-system-2-e6-01","london-system-2-e6-02","london-system-2-e6-03","london-system-2-e6-04","london-system-2-e6-05","london-system-2-e6-06","london-system-2-e6-07","london-system-2-e6-08","london-system-2-e6-09","london-system-2-e6-10","london-system-2-e6-11","london-system-2-e6-12","london-system-2-e6-13"],
        _module: "./lines/london-system.js",
        _export: "londonSystemSub1Lines",
        lines: []
      },
      {
        id: "london-system-2-c5",
        courseId: "london-system",
        side: "white",
        title: "London System – 2...c5 System",
        subtitle: "1. d4 d5 2. Bf4 c5 3. e3 (11 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 2...c5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp2pppp/8/2pp4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 11,
        lineIds: ["london-system-2-c5-01","london-system-2-c5-02","london-system-2-c5-03","london-system-2-c5-04","london-system-2-c5-05","london-system-2-c5-06","london-system-2-c5-07","london-system-2-c5-08","london-system-2-c5-09","london-system-2-c5-10","london-system-2-c5-11"],
        _module: "./lines/london-system.js",
        _export: "londonSystemSub2Lines",
        lines: []
      },
      {
        id: "london-system-2-nc6",
        courseId: "london-system",
        side: "white",
        title: "London System – 2...Nc6 System",
        subtitle: "1. d4 d5 2. Bf4 Nc6 3. e3 (10 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/ppp1pppp/2n5/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3",
        lineCount: 10,
        lineIds: ["london-system-2-nc6-01","london-system-2-nc6-02","london-system-2-nc6-03","london-system-2-nc6-04","london-system-2-nc6-05","london-system-2-nc6-06","london-system-2-nc6-07","london-system-2-nc6-08","london-system-2-nc6-09","london-system-2-nc6-10"],
        _module: "./lines/london-system.js",
        _export: "londonSystemSub3Lines",
        lines: []
      },
      {
        id: "london-system-sidelines",
        courseId: "london-system",
        side: "white",
        title: "London System – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. Bf4 Nf6 (30 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the London System.",
        previewFEN: "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 2 3",
        lineCount: 30,
        lineIds: ["london-system-sidelines-01","london-system-sidelines-02","london-system-sidelines-03","london-system-sidelines-04","london-system-sidelines-05","london-system-sidelines-06","london-system-sidelines-07","london-system-sidelines-08","london-system-sidelines-09","london-system-sidelines-10","london-system-sidelines-11","london-system-sidelines-12","london-system-sidelines-13","london-system-sidelines-14","london-system-sidelines-15","london-system-sidelines-16","london-system-sidelines-17","london-system-sidelines-18","london-system-sidelines-19","london-system-sidelines-20","london-system-sidelines-21","london-system-sidelines-22","london-system-sidelines-23","london-system-sidelines-24","london-system-sidelines-25","london-system-sidelines-26","london-system-sidelines-27","london-system-sidelines-28","london-system-sidelines-29","london-system-sidelines-30"],
        _module: "./lines/london-system.js",
        _export: "londonSystemSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "alien-gambit",
    title: "Alien Gambit",
    subtitle: "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Ng5 h6 6. Nxf7 (64 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Hyper-aggressive sacrificial weapon against the Caro-Kann (5. Ng5 h6 6. Nxf7!?), dragging Black's king into lethal central crossfire.",
    previewFEN: "rnbqkb1r/pp2pNp1/2p2n1p/8/3P4/8/PPP2PPP/R1BQKBNR b KQkq - 0 6",
    lineCount: 64,
    searchIndex: "alien gambit 1. e4 c6 2. d4 d5 3. nc3 dxe4 4. nxe4 nf6 5. ng5 h6 6. nxf7 64 repertoire lines 1. e4 gambits hyper-aggressive sacrificial weapon against the caro-kann 5. ng5 h6 6. nxf7 dragging black's king into lethal central crossfire. alien gambit 4...nf6 system 1. e4 c6 2. d4 d5 3. nd2 dxe4 4. nxe4 nf6 5. ng5 h6 55 variations main line complete repertoire coverage after 4...nf6 building active piece play and precise tactical follow-ups. checkmate mate castle alien gambit 4...bf5 system 1. e4 c6 2. d4 d5 3. nd2 dxe4 4. nxe4 bf5 5. ng5 9 variations complete repertoire coverage after 4...bf5 building active piece play and precise tactical follow-ups. ne5+ ke8 nxg4 3...dxe4 qxd5 bc4 kg8 mating attack bc4+ kh7 qd3+ e6 qh5+ bxh6 gxh6 qg6+ re1 bf7 ne5 g4 be4 o-o bxe5 dxe5 nxe5 qf3 qc7 qg3 rg8+ kd7 qf7+ bd3 bg5 qg6# bf5+ kc7 qe5+ ke7 b3 bxg5 hxg5 nxg5+ nf8 bxg7 qe2 bxe6 c5 bg6+ qg3+ rxe5 kg7 qg4 h5 qf5# qxd4 nxd4 bxh1 cxb4 re4 ng6 rg4 kg6 bf7+ qxg5 rg4+ kf8 qh6+ rxg5+ bf4+ ke6 d5+ ke2 qxh2 qxd7# qg4+ bd3# c4+ kxc4 qb3# nxg5 rdg1 cxd5 nd4# nf4 qxd1+ kxd1 qxh6 kd8 rg8 kd6 qe5# qxh6+ rhg1+ qd8 qxd8# g6# n1f3 kb6 be3 bxd7+ nf7 kc8 qe8#",
    subCourses: [
      {
        id: "alien-gambit-4-nf6",
        courseId: "alien-gambit",
        side: "white",
        title: "Alien Gambit – 4...Nf6 System",
        subtitle: "1. e4 c6 2. d4 d5 3. Nd2 dxe4 4. Nxe4 Nf6 5. Ng5 h6 (55 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pp2pppp/2p2n2/8/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5",
        lineCount: 55,
        lineIds: ["alien-gambit-4-nf6-01","alien-gambit-4-nf6-02","alien-gambit-4-nf6-03","alien-gambit-4-nf6-04","alien-gambit-4-nf6-05","alien-gambit-4-nf6-06","alien-gambit-4-nf6-07","alien-gambit-4-nf6-08","alien-gambit-4-nf6-09","alien-gambit-4-nf6-10","alien-gambit-4-nf6-11","alien-gambit-4-nf6-12","alien-gambit-4-nf6-13","alien-gambit-4-nf6-14","alien-gambit-4-nf6-15","alien-gambit-4-nf6-16","alien-gambit-4-nf6-17","alien-gambit-4-nf6-18","alien-gambit-4-nf6-19","alien-gambit-4-nf6-20","alien-gambit-4-nf6-21","alien-gambit-4-nf6-22","alien-gambit-4-nf6-23","alien-gambit-4-nf6-24","alien-gambit-4-nf6-25","alien-gambit-4-nf6-26","alien-gambit-4-nf6-27","alien-gambit-4-nf6-28","alien-gambit-4-nf6-29","alien-gambit-4-nf6-30","alien-gambit-4-nf6-31","alien-gambit-4-nf6-32","alien-gambit-4-nf6-33","alien-gambit-4-nf6-34","alien-gambit-4-nf6-35","alien-gambit-4-nf6-36","alien-gambit-4-nf6-37","alien-gambit-4-nf6-38","alien-gambit-4-nf6-39","alien-gambit-4-nf6-40","alien-gambit-4-nf6-41","alien-gambit-4-nf6-42","alien-gambit-4-nf6-43","alien-gambit-4-nf6-44","alien-gambit-4-nf6-45","alien-gambit-4-nf6-46","alien-gambit-4-nf6-47","alien-gambit-4-nf6-48","alien-gambit-4-nf6-49","alien-gambit-4-nf6-50","alien-gambit-4-nf6-51","alien-gambit-4-nf6-52","alien-gambit-4-nf6-53","alien-gambit-4-nf6-54","alien-gambit-4-nf6-55"],
        _module: "./lines/alien-gambit.js",
        _export: "alienGambitSub1Lines",
        lines: []
      },
      {
        id: "alien-gambit-4-bf5",
        courseId: "alien-gambit",
        side: "white",
        title: "Alien Gambit – 4...Bf5 System",
        subtitle: "1. e4 c6 2. d4 d5 3. Nd2 dxe4 4. Nxe4 Bf5 5. Ng5 (9 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 4...Bf5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5",
        lineCount: 9,
        lineIds: ["alien-gambit-4-bf5-01","alien-gambit-4-bf5-02","alien-gambit-4-bf5-03","alien-gambit-4-bf5-04","alien-gambit-4-bf5-05","alien-gambit-4-bf5-06","alien-gambit-4-bf5-07","alien-gambit-4-bf5-08","alien-gambit-4-bf5-09"],
        _module: "./lines/alien-gambit.js",
        _export: "alienGambitSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "fried-liver-attack",
    title: "Fried Liver Attack",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 (97 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Sacrifice the knight on f7 to expose Black's king in the center, complete with Polerio, Traxler, and Two Knights follow-ups.",
    previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    lineCount: 97,
    searchIndex: "fried liver attack 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 97 repertoire lines 1. e4 gambits sacrifice the knight on f7 to expose black's king in the center complete with polerio traxler and two knights follow-ups. fried liver attack 4...d5 system 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 d5 5. exd5 68 variations main line complete repertoire coverage after 4...d5 building active piece play and precise tactical follow-ups. checkmate mate fork sacrifice attack fried liver pin castle fried liver attack sidelines deviations 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 nxe4 29 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the fried liver attack. skewer discovered trap quickest 7...kg8 mating rd1 b5 rxd5 bxe4 bd6 d3 bxd5 qf6 bxc6+ c3 nf5 qe2 bxc6 qxc6 bxd7+ 9...kd6 qd1 bf1 dxe5 kd7 bg5 bd3 bc5 o-o 10...bxf6 be2 qc7 dxc6 nxc6 be7 nc3 ng4 ne4 exd4 nd5 bg4 h3 nb4 d6 nf4 ke7 re1 d4 bxb4+ nxc3 dxc3 nd4 bxc3 nce4 bc7 ng3 c5 rb1 b4 bb5 a4 be5 bxf2 qf7# bxd5+ qf7+ h5 hook harvest nc2 nxd5 qxc6+ bd7 qxa8+ e6 bxe6 qc3 kd6 qd3 qxd5+ kf5 ne7 bf7+ qxf3 bxf3 rhe1+ rxd5+ qxd5 a3 qd7 qxa8 nxf7 nxh8 kf6 ne4+ nxc2 re1+ be6 bf4 o-o-o nxf6+ kf7 bc7+ b6 qg3+ qa5+ bd2 4...nxe4 bf7 town 6...nxd4 full space control 6...h6 ne6 qf3+ bb3 nf7 qd5 rf8 bxf2+ kxf2 qe8 kg1 qh4 qf1 5...ke7 h6 qf3 qe7 collect consolidate 4...qe7 nf7+ bxf7+ qxf7 free rook 4...h6 qh5+",
    subCourses: [
      {
        id: "fried-liver-attack-4-d5",
        courseId: "fried-liver-attack",
        side: "white",
        title: "Fried Liver Attack – 4...d5 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 (68 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/ppp2ppp/2n2n2/3pp1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5",
        lineCount: 68,
        lineIds: ["fried-liver-attack-4-d5-01","fried-liver-attack-4-d5-02","fried-liver-attack-4-d5-03","fried-liver-attack-4-d5-04","fried-liver-attack-4-d5-05","fried-liver-attack-4-d5-06","fried-liver-attack-4-d5-07","fried-liver-attack-4-d5-08","fried-liver-attack-4-d5-09","fried-liver-attack-4-d5-10","fried-liver-attack-4-d5-11","fried-liver-attack-4-d5-12","fried-liver-attack-4-d5-13","fried-liver-attack-4-d5-14","fried-liver-attack-4-d5-15","fried-liver-attack-4-d5-16","fried-liver-attack-4-d5-17","fried-liver-attack-4-d5-18","fried-liver-attack-4-d5-19","fried-liver-attack-4-d5-20","fried-liver-attack-4-d5-21","fried-liver-attack-4-d5-22","fried-liver-attack-4-d5-23","fried-liver-attack-4-d5-24","fried-liver-attack-4-d5-25","fried-liver-attack-4-d5-26","fried-liver-attack-4-d5-27","fried-liver-attack-4-d5-28","fried-liver-attack-4-d5-29","fried-liver-attack-4-d5-30","fried-liver-attack-4-d5-31","fried-liver-attack-4-d5-32","fried-liver-attack-4-d5-33","fried-liver-attack-4-d5-34","fried-liver-attack-4-d5-35","fried-liver-attack-4-d5-36","fried-liver-attack-4-d5-37","fried-liver-attack-4-d5-38","fried-liver-attack-4-d5-39","fried-liver-attack-4-d5-40","fried-liver-attack-4-d5-41","fried-liver-attack-4-d5-42","fried-liver-attack-4-d5-43","fried-liver-attack-4-d5-44","fried-liver-attack-4-d5-45","fried-liver-attack-4-d5-46","fried-liver-attack-4-d5-47","fried-liver-attack-4-d5-48","fried-liver-attack-4-d5-49","fried-liver-attack-4-d5-50","fried-liver-attack-4-d5-51","fried-liver-attack-4-d5-52","fried-liver-attack-4-d5-53","fried-liver-attack-4-d5-54","fried-liver-attack-4-d5-55","fried-liver-attack-4-d5-56","fried-liver-attack-4-d5-57","fried-liver-attack-4-d5-58","fried-liver-attack-4-d5-59","fried-liver-attack-4-d5-60","fried-liver-attack-4-d5-61","fried-liver-attack-4-d5-62","fried-liver-attack-4-d5-63","fried-liver-attack-4-d5-64","fried-liver-attack-4-d5-65","fried-liver-attack-4-d5-66","fried-liver-attack-4-d5-67","fried-liver-attack-4-d5-68"],
        _module: "./lines/fried-liver-attack.js",
        _export: "friedLiverAttackSub1Lines",
        lines: []
      },
      {
        id: "fried-liver-attack-sidelines",
        courseId: "fried-liver-attack",
        side: "white",
        title: "Fried Liver Attack – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Nxe4 (29 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Fried Liver Attack.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n5/4p1N1/2B1n3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5",
        lineCount: 29,
        lineIds: ["fried-liver-attack-sidelines-01","fried-liver-attack-sidelines-02","fried-liver-attack-sidelines-03","fried-liver-attack-sidelines-04","fried-liver-attack-sidelines-05","fried-liver-attack-sidelines-06","fried-liver-attack-sidelines-07","fried-liver-attack-sidelines-08","fried-liver-attack-sidelines-09","fried-liver-attack-sidelines-10","fried-liver-attack-sidelines-11","fried-liver-attack-sidelines-12","fried-liver-attack-sidelines-13","fried-liver-attack-sidelines-14","fried-liver-attack-sidelines-15","fried-liver-attack-sidelines-16","fried-liver-attack-sidelines-17","fried-liver-attack-sidelines-18","fried-liver-attack-sidelines-19","fried-liver-attack-sidelines-20","fried-liver-attack-sidelines-21","fried-liver-attack-sidelines-22","fried-liver-attack-sidelines-23","fried-liver-attack-sidelines-24","fried-liver-attack-sidelines-25","fried-liver-attack-sidelines-26","fried-liver-attack-sidelines-27","fried-liver-attack-sidelines-28","fried-liver-attack-sidelines-29"],
        _module: "./lines/fried-liver-attack.js",
        _export: "friedLiverAttackSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "evans-gambit",
    title: "Evans Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 (51 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Sacrifice the b4 pawn on move four for blistering development, central domination with c3-d4, and relentless attack on f7.",
    previewFEN: "r1bqk1nr/pppp1ppp/2n5/2b1p3/1PB1P3/5N2/P1PP1PPP/RNBQK2R b KQkq - 0 4",
    lineCount: 51,
    searchIndex: "evans gambit 1. e4 e5 2. nf3 nc6 3. bc4 bc5 4. b4 51 repertoire lines 1. e4 gambits sacrifice the b4 pawn on move four for blistering development central domination with c3-d4 and relentless attack on f7. evans gambit accepted mainlines 4... bxb4 1. e4 e5 2. nf3 nc6 3. bc4 bc5 4. b4 bxb4 5. c3 34 variations tactical gambit classic evans gambit accepted battles after 4... bxb4 5. c3 against 5... ba5 5... bc5 and 5... be7. sacrifice gambit castle attack evans mate counterattack pin blunder evans gambit declined 4... nxb4 sidelines 1. e4 e5 2. nf3 nc6 3. bc4 bc5 4. b4 17 variations space advantage punish 4... nxb4 and seize commanding queenside space against 4... bb6 and rare declines. ng4 jump 9...ng8 mistake o-o d6 6...h6 refutation 8...qe7 defence nf6 cxd4 dxc3 nxc3 h6 bxc3 qd5+ ke8 qxc5 qb3 d5 bxd5 bxf7+ kf8 bxg8 qxc5+ bg5 qa4 kxf7 qxa5 bd6 bc2 a4 nxe5 qe7 be2 qa4+ nge7 d3 ng5 bb3 exd4 qxd4 b5 bxb5 rb8 be3 5...nc6 qh5+ bd4 qxc3 bg4 qh5 a3 h3 exd5 axb6",
    subCourses: [
      {
        id: "italian-evans-gambit",
        courseId: "evans-gambit",
        side: "white",
        title: "Evans Gambit – Accepted Mainlines (4... Bxb4)",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 (34 Variations)",
        category: "Tactical Gambit",
        description: "Classic Evans Gambit Accepted battles after 4... Bxb4 5. c3 against 5... Ba5, 5... Bc5, and 5... Be7.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/4p3/1bB1P3/2P2N2/P2P1PPP/RNBQK2R b KQkq - 0 5",
        lineCount: 34,
        lineIds: ["italian-evans-gambit-01","italian-evans-gambit-02","italian-evans-gambit-03","italian-evans-gambit-04","italian-evans-gambit-05","italian-evans-gambit-06","italian-evans-gambit-07","italian-evans-gambit-08","italian-evans-gambit-09","italian-evans-gambit-10","italian-evans-gambit-11","italian-evans-gambit-12","italian-evans-gambit-13","italian-evans-gambit-14","italian-evans-gambit-15","italian-evans-gambit-16","italian-evans-gambit-17","italian-evans-gambit-18","italian-evans-gambit-19","italian-evans-gambit-20","italian-evans-gambit-21","italian-evans-gambit-22","italian-evans-gambit-23","italian-evans-gambit-24","italian-evans-gambit-25","italian-evans-gambit-26","italian-evans-gambit-27","italian-evans-gambit-28","italian-evans-gambit-29","italian-evans-gambit-30","italian-evans-gambit-31","italian-evans-gambit-32","italian-evans-gambit-33","italian-evans-gambit-34"],
        _module: "./lines/italian-evans.js",
        _export: "evansGambitLines",
        lines: []
      },
      {
        id: "evans-gambit-declined",
        courseId: "evans-gambit",
        side: "white",
        title: "Evans Gambit – Declined & 4... Nxb4 Sidelines",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 (17 Variations)",
        category: "Space Advantage",
        description: "Punish 4... Nxb4 and seize commanding queenside space against 4... Bb6 and rare declines.",
        previewFEN: "r1bqk1nr/pppp1ppp/1bn5/4p3/1PB1P3/5N2/P1PP1PPP/RNBQK2R w KQkq - 1 5",
        lineCount: 17,
        lineIds: ["evans-gambit-declined-01","evans-gambit-declined-02","evans-gambit-declined-03","evans-gambit-declined-04","evans-gambit-declined-05","evans-gambit-declined-06","evans-gambit-declined-07","evans-gambit-declined-08","evans-gambit-declined-09","evans-gambit-declined-10","evans-gambit-declined-11","evans-gambit-declined-12","evans-gambit-declined-13","evans-gambit-declined-14","evans-gambit-declined-15","evans-gambit-declined-16","evans-gambit-declined-17"],
        _module: "./lines/italian-evans.js",
        _export: "evansDeclinedLines",
        lines: []
      }
    ]
  },
  {
    id: "vienna-gambit",
    title: "Vienna Gambit",
    subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 (52 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Win a tempo on the f6 knight with 3. f4, open the f-file, and launch a direct kingside and central assault.",
    previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3",
    lineCount: 52,
    searchIndex: "vienna gambit 1. e4 e5 2. nc3 nf6 3. f4 52 repertoire lines 1. e4 gambits win a tempo on the f6 knight with 3. f4 open the f-file and launch a direct kingside and central assault. vienna gambit 3...exf4 system 1. e4 e5 2. nc3 nf6 3. f4 exf4 4. e5 30 variations main line complete repertoire coverage after 3...exf4 building active piece play and precise tactical follow-ups. pin attack defense castle checkmate mate fork counterattack vienna gambit 3...d6 system 1. e4 e5 2. nc3 nf6 3. f4 d6 4. nf3 10 variations complete repertoire coverage after 3...d6 building active piece play and precise tactical follow-ups. vienna gambit 3...d5 system 1. e4 e5 2. nc3 nf6 3. f4 d5 4. fxe5 nxe4 5. qf3 7 variations complete repertoire coverage after 3...d5 building active piece play and precise tactical follow-ups. vienna gambit sidelines deviations 1. e4 e5 2. nc3 nf6 3. f4 nc6 5 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the vienna gambit. challenge accepted fight punish mistake. mistake mating game qe2 dxe5 ng4 qxg4 bb4 nd5 d4 bc5 bxf4 bg4 nxd5 be7 qxe5 g5 qxe5+ bd6 be6 exd6+ bc4 exd6 ne4 h4 h3 d3 bxc6 bd3 bb5 o-o nd4 bxd7+ f5 a3 nh5 bxc3 rb1 qg3 dxc3 be2 qh4+ g3 c5 ng6",
    subCourses: [
      {
        id: "vienna-gambit-3-exf4",
        courseId: "vienna-gambit",
        side: "white",
        title: "Vienna Gambit – 3...exf4 System",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 (30 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...exf4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/8/4Pp2/2N5/PPPP2PP/R1BQKBNR w KQkq - 0 4",
        lineCount: 30,
        lineIds: ["vienna-gambit-3-exf4-01","vienna-gambit-3-exf4-02","vienna-gambit-3-exf4-03","vienna-gambit-3-exf4-04","vienna-gambit-3-exf4-05","vienna-gambit-3-exf4-06","vienna-gambit-3-exf4-07","vienna-gambit-3-exf4-08","vienna-gambit-3-exf4-09","vienna-gambit-3-exf4-10","vienna-gambit-3-exf4-11","vienna-gambit-3-exf4-12","vienna-gambit-3-exf4-13","vienna-gambit-3-exf4-14","vienna-gambit-3-exf4-15","vienna-gambit-3-exf4-16","vienna-gambit-3-exf4-17","vienna-gambit-3-exf4-18","vienna-gambit-3-exf4-19","vienna-gambit-3-exf4-20","vienna-gambit-3-exf4-21","vienna-gambit-3-exf4-22","vienna-gambit-3-exf4-23","vienna-gambit-3-exf4-24","vienna-gambit-3-exf4-25","vienna-gambit-3-exf4-26","vienna-gambit-3-exf4-27","vienna-gambit-3-exf4-28","vienna-gambit-3-exf4-29","vienna-gambit-3-exf4-30"],
        _module: "./lines/vienna-gambit.js",
        _export: "viennaGambitSub1Lines",
        lines: []
      },
      {
        id: "vienna-gambit-3-d6",
        courseId: "vienna-gambit",
        side: "white",
        title: "Vienna Gambit – 3...d6 System",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 d6 4. Nf3 (10 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 3...d6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp2ppp/3p1n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR w KQkq - 0 4",
        lineCount: 10,
        lineIds: ["vienna-gambit-3-d6-01","vienna-gambit-3-d6-02","vienna-gambit-3-d6-03","vienna-gambit-3-d6-04","vienna-gambit-3-d6-05","vienna-gambit-3-d6-06","vienna-gambit-3-d6-07","vienna-gambit-3-d6-08","vienna-gambit-3-d6-09","vienna-gambit-3-d6-10"],
        _module: "./lines/vienna-gambit.js",
        _export: "viennaGambitSub2Lines",
        lines: []
      },
      {
        id: "vienna-gambit-3-d5",
        courseId: "vienna-gambit",
        side: "white",
        title: "Vienna Gambit – 3...d5 System",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Qf3 (7 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 3...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp2ppp/5n2/3pp3/4PP2/2N5/PPPP2PP/R1BQKBNR w KQkq - 0 4",
        lineCount: 7,
        lineIds: ["vienna-gambit-3-d5-01","vienna-gambit-3-d5-02","vienna-gambit-3-d5-03","vienna-gambit-3-d5-04","vienna-gambit-3-d5-05","vienna-gambit-3-d5-06","vienna-gambit-3-d5-07"],
        _module: "./lines/vienna-gambit.js",
        _export: "viennaGambitSub3Lines",
        lines: []
      },
      {
        id: "vienna-gambit-sidelines",
        courseId: "vienna-gambit",
        side: "white",
        title: "Vienna Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 Nc6 (5 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Vienna Gambit.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR w KQkq - 1 4",
        lineCount: 5,
        lineIds: ["vienna-gambit-sidelines-01","vienna-gambit-sidelines-02","vienna-gambit-sidelines-03","vienna-gambit-sidelines-04","vienna-gambit-sidelines-05"],
        _module: "./lines/vienna-gambit.js",
        _export: "viennaGambitSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "vienna-game",
    title: "Vienna Game",
    subtitle: "1. e4 e5 2. Nc3 (52 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Flexible 2. Nc3 system combining solid central control, Bc4 pressure, and timely f4 pawn breaks against every Black setup.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 2",
    lineCount: 52,
    searchIndex: "vienna game 1. e4 e5 2. nc3 52 repertoire lines 1. e4 openings flexible 2. nc3 system combining solid central control bc4 pressure and timely f4 pawn breaks against every black setup. vienna game 2...nf6 system 1. e4 e5 2. nc3 nf6 3. bc4 26 variations main line complete repertoire coverage after 2...nf6 building active piece play and precise tactical follow-ups. castle sacrifice attack mate pin vienna game 2...nc6 system 1. e4 e5 2. nc3 nc6 3. bc4 13 variations complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. vienna vienna game sidelines deviations 1. e4 e5 2. nc3 bc5 13 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the vienna game. d4 d5 exd5 nf3 qf4 bf6 qd5 qe7 nxc7+ qf6 na4 bb6 nxb6 dxc3 nxe4 d3 bb4 bd2 exf4 bxf4 be7 exd4 qxd4 o-o f3 bb4+ d6 ng5 4...o-o nxd5 ng4 qe2 na5 qf3 bg4 nh3 qd4 nd5 bxd5 qg4 g6 kf8 h5 qg5 nxe5 h3 bxf2+ kxf2 be6 bxe6 b4",
    subCourses: [
      {
        id: "vienna-game-2-nf6",
        courseId: "vienna-game",
        side: "white",
        title: "Vienna Game – 2...Nf6 System",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. Bc4 (26 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3",
        lineCount: 26,
        lineIds: ["vienna-game-2-nf6-01","vienna-game-2-nf6-02","vienna-game-2-nf6-03","vienna-game-2-nf6-04","vienna-game-2-nf6-05","vienna-game-2-nf6-06","vienna-game-2-nf6-07","vienna-game-2-nf6-08","vienna-game-2-nf6-09","vienna-game-2-nf6-10","vienna-game-2-nf6-11","vienna-game-2-nf6-12","vienna-game-2-nf6-13","vienna-game-2-nf6-14","vienna-game-2-nf6-15","vienna-game-2-nf6-16","vienna-game-2-nf6-17","vienna-game-2-nf6-18","vienna-game-2-nf6-19","vienna-game-2-nf6-20","vienna-game-2-nf6-21","vienna-game-2-nf6-22","vienna-game-2-nf6-23","vienna-game-2-nf6-24","vienna-game-2-nf6-25","vienna-game-2-nf6-26"],
        _module: "./lines/vienna-game.js",
        _export: "viennaGameSub1Lines",
        lines: []
      },
      {
        id: "vienna-game-2-nc6",
        courseId: "vienna-game",
        side: "white",
        title: "Vienna Game – 2...Nc6 System",
        subtitle: "1. e4 e5 2. Nc3 Nc6 3. Bc4 (13 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3",
        lineCount: 13,
        lineIds: ["vienna-game-2-nc6-01","vienna-game-2-nc6-02","vienna-game-2-nc6-03","vienna-game-2-nc6-04","vienna-game-2-nc6-05","vienna-game-2-nc6-06","vienna-game-2-nc6-07","vienna-game-2-nc6-08","vienna-game-2-nc6-09","vienna-game-2-nc6-10","vienna-game-2-nc6-11","vienna-game-2-nc6-12","vienna-game-2-nc6-13"],
        _module: "./lines/vienna-game.js",
        _export: "viennaGameSub2Lines",
        lines: []
      },
      {
        id: "vienna-game-sidelines",
        courseId: "vienna-game",
        side: "white",
        title: "Vienna Game – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nc3 Bc5 (13 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Vienna Game.",
        previewFEN: "rnbqk1nr/pppp1ppp/8/2b1p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3",
        lineCount: 13,
        lineIds: ["vienna-game-sidelines-01","vienna-game-sidelines-02","vienna-game-sidelines-03","vienna-game-sidelines-04","vienna-game-sidelines-05","vienna-game-sidelines-06","vienna-game-sidelines-07","vienna-game-sidelines-08","vienna-game-sidelines-09","vienna-game-sidelines-10","vienna-game-sidelines-11","vienna-game-sidelines-12","vienna-game-sidelines-13"],
        _module: "./lines/vienna-game.js",
        _export: "viennaGameSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "queens-gambit",
    title: "Queen's Gambit",
    subtitle: "1. d4 d5 2. c4 (113 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Challenge Black's center immediately with 1. d4 d5 2. c4 across both Queen's Gambit Accepted and Queen's Gambit Declined mainlines.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
    lineCount: 113,
    searchIndex: "queen's gambit 1. d4 d5 2. c4 113 repertoire lines 1. d4 openings challenge black's center immediately with 1. d4 d5 2. c4 across both queen's gambit accepted and queen's gambit declined mainlines. queen's gambit vs queen's gambit declined 1. d4 d5 2. c4 e6 54 variations main line build classical central dominance and minority attacks against 2... e6 and slav structures. gambit nimzo marshall pin castle checkmate mate queen's gambit vs queen's gambit accepted 1. d4 d5 2. c4 dxc4 59 variations central initiative recover the gambit pawn smoothly while seizing full central space and rapid piece activity. attack qgd queenside shove tactical e4 f5 exd5 bd3 nc6 e5 surge lock h6 bh4 c5 o-o cxd5 nxd5 dxc5 bxc5 qxd5 bb4 bxc4 nf3 bb4+ bd2 bg5 e3 bxc3 qh5 bxc3+ nc3 bxf6 cxd4 qa4+ nf8 f3 rc1 ng5+ bxg5 hxg5+ be4 bxc6 c6 be7 qc2 nxe4 na4 g6 bxg6 nxd4 h5+ kh6 qg4 re8 qxf7+ kg8 qf3 f6 qh7# mating bg7 nxc7 kf5 qf3# h4 qd3+ nd6 nd7 bh7+ rae1 na6 bxa8 nxc3 qga heist f7 smash steamroll rook na3 qd7 qxb5 bxb5+ nd5 be3 qxd3 nxg6 nf6 qh3 nxc4 nxe5 qb3 bxf7+ a6 nxb5 qe6+ qe7 qc8+ a4 bxa4 qxa4+ bc5 ne5 axb5 ng4 dxc6 qxf3 qxd4 b5 qxc4 nf2 kxf2 ng8 bg4 kxe5 qf4# qa6 nb5 bf4 qa5+ dxe5 ba6 bxf3 nbd2 ke7 bxg8 ne5+ ke6 qxg4+ fxe5 d2+ nxd2 bh5 bb5 c3 qf7# ngf6 nb5+",
    subCourses: [
      {
        id: "queens-gambit-qgd-white",
        courseId: "queens-gambit",
        side: "white",
        title: "Queen's Gambit – vs Queen's Gambit Declined",
        subtitle: "1. d4 d5 2. c4 e6 (54 Variations)",
        category: "Main Line",
        description: "Build classical central dominance and minority attacks against 2... e6 and Slav structures.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3",
        lineCount: 54,
        lineIds: ["queens-gambit-qgd-white-01","queens-gambit-qgd-white-02","queens-gambit-qgd-white-03","queens-gambit-qgd-white-04","queens-gambit-qgd-white-05","queens-gambit-qgd-white-06","queens-gambit-qgd-white-07","queens-gambit-qgd-white-08","queens-gambit-qgd-white-09","queens-gambit-qgd-white-10","queens-gambit-qgd-white-11","queens-gambit-qgd-white-12","queens-gambit-qgd-white-13","queens-gambit-qgd-white-14","queens-gambit-qgd-white-15","queens-gambit-qgd-white-16","queens-gambit-qgd-white-17","queens-gambit-qgd-white-18","queens-gambit-qgd-white-19","queens-gambit-qgd-white-20","queens-gambit-qgd-white-21","queens-gambit-qgd-white-22","queens-gambit-qgd-white-23","queens-gambit-qgd-white-24","queens-gambit-qgd-white-25","queens-gambit-qgd-white-26","queens-gambit-qgd-white-27","queens-gambit-qgd-white-28","queens-gambit-qgd-white-29","queens-gambit-qgd-white-30","queens-gambit-qgd-white-31","queens-gambit-qgd-white-32","queens-gambit-qgd-white-33","queens-gambit-qgd-white-34","queens-gambit-qgd-white-35","queens-gambit-qgd-white-36","queens-gambit-qgd-white-37","queens-gambit-qgd-white-38","queens-gambit-qgd-white-39","queens-gambit-qgd-white-40","queens-gambit-qgd-white-41","queens-gambit-qgd-white-42","queens-gambit-qgd-white-43","queens-gambit-qgd-white-44","queens-gambit-qgd-white-45","queens-gambit-qgd-white-46","queens-gambit-qgd-white-47","queens-gambit-qgd-white-48","queens-gambit-qgd-white-49","queens-gambit-qgd-white-50","queens-gambit-qgd-white-51","queens-gambit-qgd-white-52","queens-gambit-qgd-white-53","queens-gambit-qgd-white-54"],
        _module: "./lines/queens-gambit.js",
        _export: "queensGambitDeclinedWhiteLines",
        lines: []
      },
      {
        id: "queens-gambit-qga-white",
        courseId: "queens-gambit",
        side: "white",
        title: "Queen's Gambit – vs Queen's Gambit Accepted",
        subtitle: "1. d4 d5 2. c4 dxc4 (59 Variations)",
        category: "Central Initiative",
        description: "Recover the gambit pawn smoothly while seizing full central space and rapid piece activity.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pPP3/8/PP3PPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 59,
        lineIds: ["queens-gambit-qga-white-01","queens-gambit-qga-white-02","queens-gambit-qga-white-03","queens-gambit-qga-white-04","queens-gambit-qga-white-05","queens-gambit-qga-white-06","queens-gambit-qga-white-07","queens-gambit-qga-white-08","queens-gambit-qga-white-09","queens-gambit-qga-white-10","queens-gambit-qga-white-11","queens-gambit-qga-white-12","queens-gambit-qga-white-13","queens-gambit-qga-white-14","queens-gambit-qga-white-15","queens-gambit-qga-white-16","queens-gambit-qga-white-17","queens-gambit-qga-white-18","queens-gambit-qga-white-19","queens-gambit-qga-white-20","queens-gambit-qga-white-21","queens-gambit-qga-white-22","queens-gambit-qga-white-23","queens-gambit-qga-white-24","queens-gambit-qga-white-25","queens-gambit-qga-white-26","queens-gambit-qga-white-27","queens-gambit-qga-white-28","queens-gambit-qga-white-29","queens-gambit-qga-white-30","queens-gambit-qga-white-31","queens-gambit-qga-white-32","queens-gambit-qga-white-33","queens-gambit-qga-white-34","queens-gambit-qga-white-35","queens-gambit-qga-white-36","queens-gambit-qga-white-37","queens-gambit-qga-white-38","queens-gambit-qga-white-39","queens-gambit-qga-white-40","queens-gambit-qga-white-41","queens-gambit-qga-white-42","queens-gambit-qga-white-43","queens-gambit-qga-white-44","queens-gambit-qga-white-45","queens-gambit-qga-white-46","queens-gambit-qga-white-47","queens-gambit-qga-white-48","queens-gambit-qga-white-49","queens-gambit-qga-white-50","queens-gambit-qga-white-51","queens-gambit-qga-white-52","queens-gambit-qga-white-53","queens-gambit-qga-white-54","queens-gambit-qga-white-55","queens-gambit-qga-white-56","queens-gambit-qga-white-57","queens-gambit-qga-white-58","queens-gambit-qga-white-59"],
        _module: "./lines/queens-gambit.js",
        _export: "queensGambitAcceptedWhiteLines",
        lines: []
      }
    ]
  },
  {
    id: "scotch-game",
    title: "Scotch Game",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 (66 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Open the center on move three with 3. d4, seizing central space and sharp open-board tactics.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3",
    lineCount: 66,
    searchIndex: "scotch game 1. e4 e5 2. nf3 nc6 3. d4 66 repertoire lines 1. e4 openings open the center on move three with 3. d4 seizing central space and sharp open-board tactics. scotch game 3...exd4 system 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. nxd4 52 variations main line complete repertoire coverage after 3...exd4 building active piece play and precise tactical follow-ups. attack scotch pin fork castle scotch game sidelines deviations 1. e4 e5 2. nf3 nc6 3. d4 nf6 14 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the scotch game. checkmate mate knight hunt pawn uppercut damage bb5 qc8 qxe7 nc3 nf4 qxc6 qg6 bd3 qd5 bxf4 nxd6+ cxd6 qxd4 b6 qb6 be3 d6 nxc6 bxc6 bxc5 bxd4 exd6 qxd6 bf4 qxe5+ qe7 nb5 qh4+ kg8 bh6 qe3 ng4 qe4 d5 exd5 dxc6 qxd8+ nd5 qd8 nxb6 be6 bc4 qh4 o-o dxe5 bg7 nh5 g4 qa5+ bd2 qe5 n1c3 bxe3 nxd8 nge7 exf6 qxc7 h6 bxh6 ne5 be2 f4 qf4 nf6+ kh8 qh5 rc8 qxb7 be7 nb6 bxd6 qxg7 qh5+ kg7 bh6+ nxc3 bxe6 kg6 nxe5 nxf2 qxf7# mating re8 bg5 kick nce7 c4 nd4 nb4 bc5 c3 bb4+",
    subCourses: [
      {
        id: "scotch-game-3-exd4",
        courseId: "scotch-game",
        side: "white",
        title: "Scotch Game – 3...exd4 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 (52 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...exd4, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4",
        lineCount: 52,
        lineIds: ["scotch-game-3-exd4-01","scotch-game-3-exd4-02","scotch-game-3-exd4-03","scotch-game-3-exd4-04","scotch-game-3-exd4-05","scotch-game-3-exd4-06","scotch-game-3-exd4-07","scotch-game-3-exd4-08","scotch-game-3-exd4-09","scotch-game-3-exd4-10","scotch-game-3-exd4-11","scotch-game-3-exd4-12","scotch-game-3-exd4-13","scotch-game-3-exd4-14","scotch-game-3-exd4-15","scotch-game-3-exd4-16","scotch-game-3-exd4-17","scotch-game-3-exd4-18","scotch-game-3-exd4-19","scotch-game-3-exd4-20","scotch-game-3-exd4-21","scotch-game-3-exd4-22","scotch-game-3-exd4-23","scotch-game-3-exd4-24","scotch-game-3-exd4-25","scotch-game-3-exd4-26","scotch-game-3-exd4-27","scotch-game-3-exd4-28","scotch-game-3-exd4-29","scotch-game-3-exd4-30","scotch-game-3-exd4-31","scotch-game-3-exd4-32","scotch-game-3-exd4-33","scotch-game-3-exd4-34","scotch-game-3-exd4-35","scotch-game-3-exd4-36","scotch-game-3-exd4-37","scotch-game-3-exd4-38","scotch-game-3-exd4-39","scotch-game-3-exd4-40","scotch-game-3-exd4-41","scotch-game-3-exd4-42","scotch-game-3-exd4-43","scotch-game-3-exd4-44","scotch-game-3-exd4-45","scotch-game-3-exd4-46","scotch-game-3-exd4-47","scotch-game-3-exd4-48","scotch-game-3-exd4-49","scotch-game-3-exd4-50","scotch-game-3-exd4-51","scotch-game-3-exd4-52"],
        _module: "./lines/scotch-game.js",
        _export: "scotchGameSub1Lines",
        lines: []
      },
      {
        id: "scotch-game-sidelines",
        courseId: "scotch-game",
        side: "white",
        title: "Scotch Game – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 Nf6 (14 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Scotch Game.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 1 4",
        lineCount: 14,
        lineIds: ["scotch-game-sidelines-01","scotch-game-sidelines-02","scotch-game-sidelines-03","scotch-game-sidelines-04","scotch-game-sidelines-05","scotch-game-sidelines-06","scotch-game-sidelines-07","scotch-game-sidelines-08","scotch-game-sidelines-09","scotch-game-sidelines-10","scotch-game-sidelines-11","scotch-game-sidelines-12","scotch-game-sidelines-13","scotch-game-sidelines-14"],
        _module: "./lines/scotch-game.js",
        _export: "scotchGameSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "scotch-gambit",
    title: "Scotch Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 (24 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Bypass quiet theory after 3. d4 exd4 with 4. Bc4, prioritizing blazing piece activity and tactical threats against f7.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/8/2BpP3/5N2/PPP2PPP/RNBQK2R b KQkq - 1 4",
    lineCount: 24,
    searchIndex: "scotch gambit 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. bc4 24 repertoire lines 1. e4 gambits bypass quiet theory after 3. d4 exd4 with 4. bc4 prioritizing blazing piece activity and tactical threats against f7. scotch gambit 4...nf6 system 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. bc4 nf6 5. e5 9 variations main line complete repertoire coverage after 4...nf6 building active piece play and precise tactical follow-ups. gambit attack scotch castle scotch gambit 4...bc5 system 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. bc4 bc5 5. c3 4 variations complete repertoire coverage after 4...bc5 building active piece play and precise tactical follow-ups. pin scotch gambit 4...h6 system 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. bc4 h6 5. c3 4 variations complete repertoire coverage after 4...h6 building active piece play and precise tactical follow-ups. scotch gambit sidelines deviations 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. bc4 bb4+ 7 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the scotch gambit. mate sacrifice checkmate blunder trap fork defense 5...qe7 o-o ngxe5 nxe5 nxd4 bd7 bxc6 dxc3 nxc3 be7 re1 be3 d3 qe3 bxf7+ kxf7 qd5+ cxd4 kf8 bb3 d6 4...bb4 followed 4...bb4+ 6...ba5 6...be7 win 4...be7 nh6 mating qf6",
    subCourses: [
      {
        id: "scotch-gambit-4-nf6",
        courseId: "scotch-gambit",
        side: "white",
        title: "Scotch Gambit – 4...Nf6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 Nf6 5. e5 (9 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/8/2BpP3/5N2/PPP2PPP/RNBQK2R w KQkq - 2 5",
        lineCount: 9,
        lineIds: ["scotch-gambit-4-nf6-01","scotch-gambit-4-nf6-02","scotch-gambit-4-nf6-03","scotch-gambit-4-nf6-04","scotch-gambit-4-nf6-05","scotch-gambit-4-nf6-06","scotch-gambit-4-nf6-07","scotch-gambit-4-nf6-08","scotch-gambit-4-nf6-09"],
        _module: "./lines/scotch-gambit.js",
        _export: "scotchGambitSub1Lines",
        lines: []
      },
      {
        id: "scotch-gambit-4-bc5",
        courseId: "scotch-gambit",
        side: "white",
        title: "Scotch Gambit – 4...Bc5 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 Bc5 5. c3 (4 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 4...Bc5, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/2b5/2BpP3/5N2/PPP2PPP/RNBQK2R w KQkq - 2 5",
        lineCount: 4,
        lineIds: ["scotch-gambit-4-bc5-01","scotch-gambit-4-bc5-02","scotch-gambit-4-bc5-03","scotch-gambit-4-bc5-04"],
        _module: "./lines/scotch-gambit.js",
        _export: "scotchGambitSub2Lines",
        lines: []
      },
      {
        id: "scotch-gambit-4-h6",
        courseId: "scotch-gambit",
        side: "white",
        title: "Scotch Gambit – 4...h6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 h6 5. c3 (4 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 4...h6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp1pp1/2n4p/8/2BpP3/5N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
        lineCount: 4,
        lineIds: ["scotch-gambit-4-h6-01","scotch-gambit-4-h6-02","scotch-gambit-4-h6-03","scotch-gambit-4-h6-04"],
        _module: "./lines/scotch-gambit.js",
        _export: "scotchGambitSub3Lines",
        lines: []
      },
      {
        id: "scotch-gambit-sidelines",
        courseId: "scotch-gambit",
        side: "white",
        title: "Scotch Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 Bb4+ (7 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Scotch Gambit.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/8/1bBpP3/5N2/PPP2PPP/RNBQK2R w KQkq - 2 5",
        lineCount: 7,
        lineIds: ["scotch-gambit-sidelines-01","scotch-gambit-sidelines-02","scotch-gambit-sidelines-03","scotch-gambit-sidelines-04","scotch-gambit-sidelines-05","scotch-gambit-sidelines-06","scotch-gambit-sidelines-07"],
        _module: "./lines/scotch-gambit.js",
        _export: "scotchGambitSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "goring-gambit",
    title: "Göring Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. c3 (42 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Sacrifice a pawn with 4. c3 in the Scotch Game to open both central files and unleash unstoppable development.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/8/3pP3/2P2N2/PP3PPP/RNBQKB1R b KQkq - 0 4",
    lineCount: 42,
    searchIndex: "g ring gambit 1. e4 e5 2. nf3 nc6 3. d4 exd4 4. c3 42 repertoire lines 1. e4 gambits sacrifice a pawn with 4. c3 in the scotch game to open both central files and unleash unstoppable development. g ring gambit 2...exd4 system 1. e4 e5 2. d4 exd4 3. c3 35 variations main line complete repertoire coverage after 2...exd4 building active piece play and precise tactical follow-ups. sacrifice gambit castle checkmate mate g ring gambit sidelines deviations 1. e4 e5 2. d4 nc6 7 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the g ring gambit. endgame fork trap attack nxe5 ba6 rb8 bxb7 bd3 bxd3 qxd3 nxc3 d6 bc4 bxf7+ nf6 nxe6 nxd5 exd5 bg4 o-o mating qxe4+ qe7 qxe7+ cxd4 d3 nf4 rh8 bb2+ qb3 be6 bxe6 be7 rd1 qe6 qxc7 qd7 qxb7 g6 bg5 na5 bd5 qa4+ bxf5 nh6 bxh6 ne5+ ke7 ng6+ dxe5 qxd8 nd5 ng5 qxd1 o-o-o qxc6 bd7 qxd4 bd6 qxe6 nxc7+ ba3 kg8 qf7+ bb7 rac1 ne7 bb2# qh5 ke6 qf5# decline qxd8+ nxd8 d5 f6",
    subCourses: [
      {
        id: "goring-gambit-2-exd4",
        courseId: "goring-gambit",
        side: "white",
        title: "Göring Gambit – 2...exd4 System",
        subtitle: "1. e4 e5 2. d4 exd4 3. c3 (35 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...exd4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/8/3pP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 35,
        lineIds: ["goring-gambit-2-exd4-01","goring-gambit-2-exd4-02","goring-gambit-2-exd4-03","goring-gambit-2-exd4-04","goring-gambit-2-exd4-05","goring-gambit-2-exd4-06","goring-gambit-2-exd4-07","goring-gambit-2-exd4-08","goring-gambit-2-exd4-09","goring-gambit-2-exd4-10","goring-gambit-2-exd4-11","goring-gambit-2-exd4-12","goring-gambit-2-exd4-13","goring-gambit-2-exd4-14","goring-gambit-2-exd4-15","goring-gambit-2-exd4-16","goring-gambit-2-exd4-17","goring-gambit-2-exd4-18","goring-gambit-2-exd4-19","goring-gambit-2-exd4-20","goring-gambit-2-exd4-21","goring-gambit-2-exd4-22","goring-gambit-2-exd4-23","goring-gambit-2-exd4-24","goring-gambit-2-exd4-25","goring-gambit-2-exd4-26","goring-gambit-2-exd4-27","goring-gambit-2-exd4-28","goring-gambit-2-exd4-29","goring-gambit-2-exd4-30","goring-gambit-2-exd4-31","goring-gambit-2-exd4-32","goring-gambit-2-exd4-33","goring-gambit-2-exd4-34","goring-gambit-2-exd4-35"],
        _module: "./lines/goring-gambit.js",
        _export: "goringGambitSub1Lines",
        lines: []
      },
      {
        id: "goring-gambit-sidelines",
        courseId: "goring-gambit",
        side: "white",
        title: "Göring Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. d4 Nc6 (7 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Göring Gambit.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 7,
        lineIds: ["goring-gambit-sidelines-01","goring-gambit-sidelines-02","goring-gambit-sidelines-03","goring-gambit-sidelines-04","goring-gambit-sidelines-05","goring-gambit-sidelines-06","goring-gambit-sidelines-07"],
        _module: "./lines/goring-gambit.js",
        _export: "goringGambitSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "danish-gambit",
    title: "Danish Gambit",
    subtitle: "1. e4 e5 2. d4 exd4 3. c3 (58 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Offer two central pawns with 3. c3 and 4. Bc4 to unleash twin raking bishops directly at Black's kingside.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR b KQkq - 0 3",
    lineCount: 58,
    searchIndex: "danish gambit 1. e4 e5 2. d4 exd4 3. c3 58 repertoire lines 1. e4 gambits offer two central pawns with 3. c3 and 4. bc4 to unleash twin raking bishops directly at black's kingside. danish gambit 2...exd4 system 1. e4 e5 2. d4 exd4 3. c3 35 variations main line complete repertoire coverage after 2...exd4 building active piece play and precise tactical follow-ups. sacrifice checkmate mate castle danish gambit 2...f6 system 1. e4 e5 2. d4 f6 3. dxe5 fxe5 4. qh5+ 15 variations complete repertoire coverage after 2...f6 building active piece play and precise tactical follow-ups. danish gambit sidelines deviations 1. e4 e5 2. d4 nc6 8 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the danish gambit. gambit attack endgame lasers exf6 gxf6 nc3 nf3 nxe4 qxg7# mating bc5 bxf7+ ne5 bxb2 d5 exd5 exf6+ nge7 fxe7 qe7 nxc3 qf6 bxc3+ bxc3 ng8 ne2 fxg7 bb4+ bxd5 bg4 d6 qb3 qe2 qb4+ bc3 qf3+ kg8 qb3+ d3 bxd3 nd5 qxf6 bxf6 bxg7 na6 nf6+ o-o rfe1 qxb4 be6 bxe6 ne4 nxf6 nh5 qxh5 be7 rxg7 nxc7+ bc4+ kg6 qf5# rook robbery qxh8 bh6 qxe5+ qg3+ kf6 qg5# nf6 bg5 kf7 ne7 qg7 qxg7 kh5 bf7+ nbc6 bg7 qxg8+ bxd5+ qxe6# bb4 knight ambush nb5 bxb5 nce7 be3 bb5 bf4 bg5+",
    subCourses: [
      {
        id: "danish-gambit-2-exd4",
        courseId: "danish-gambit",
        side: "white",
        title: "Danish Gambit – 2...exd4 System",
        subtitle: "1. e4 e5 2. d4 exd4 3. c3 (35 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...exd4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/8/3pP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 35,
        lineIds: ["danish-gambit-2-exd4-01","danish-gambit-2-exd4-02","danish-gambit-2-exd4-03","danish-gambit-2-exd4-04","danish-gambit-2-exd4-05","danish-gambit-2-exd4-06","danish-gambit-2-exd4-07","danish-gambit-2-exd4-08","danish-gambit-2-exd4-09","danish-gambit-2-exd4-10","danish-gambit-2-exd4-11","danish-gambit-2-exd4-12","danish-gambit-2-exd4-13","danish-gambit-2-exd4-14","danish-gambit-2-exd4-15","danish-gambit-2-exd4-16","danish-gambit-2-exd4-17","danish-gambit-2-exd4-18","danish-gambit-2-exd4-19","danish-gambit-2-exd4-20","danish-gambit-2-exd4-21","danish-gambit-2-exd4-22","danish-gambit-2-exd4-23","danish-gambit-2-exd4-24","danish-gambit-2-exd4-25","danish-gambit-2-exd4-26","danish-gambit-2-exd4-27","danish-gambit-2-exd4-28","danish-gambit-2-exd4-29","danish-gambit-2-exd4-30","danish-gambit-2-exd4-31","danish-gambit-2-exd4-32","danish-gambit-2-exd4-33","danish-gambit-2-exd4-34","danish-gambit-2-exd4-35"],
        _module: "./lines/danish-gambit.js",
        _export: "danishGambitSub1Lines",
        lines: []
      },
      {
        id: "danish-gambit-2-f6",
        courseId: "danish-gambit",
        side: "white",
        title: "Danish Gambit – 2...f6 System",
        subtitle: "1. e4 e5 2. d4 f6 3. dxe5 fxe5 4. Qh5+ (15 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 2...f6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp2pp/5p2/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 15,
        lineIds: ["danish-gambit-2-f6-01","danish-gambit-2-f6-02","danish-gambit-2-f6-03","danish-gambit-2-f6-04","danish-gambit-2-f6-05","danish-gambit-2-f6-06","danish-gambit-2-f6-07","danish-gambit-2-f6-08","danish-gambit-2-f6-09","danish-gambit-2-f6-10","danish-gambit-2-f6-11","danish-gambit-2-f6-12","danish-gambit-2-f6-13","danish-gambit-2-f6-14","danish-gambit-2-f6-15"],
        _module: "./lines/danish-gambit.js",
        _export: "danishGambitSub2Lines",
        lines: []
      },
      {
        id: "danish-gambit-sidelines",
        courseId: "danish-gambit",
        side: "white",
        title: "Danish Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. d4 Nc6 (8 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Danish Gambit.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 8,
        lineIds: ["danish-gambit-sidelines-01","danish-gambit-sidelines-02","danish-gambit-sidelines-03","danish-gambit-sidelines-04","danish-gambit-sidelines-05","danish-gambit-sidelines-06","danish-gambit-sidelines-07","danish-gambit-sidelines-08"],
        _module: "./lines/danish-gambit.js",
        _export: "danishGambitSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "kings-gambit",
    title: "King's Gambit",
    subtitle: "1. e4 e5 2. f4 (40 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Classic romantic assault starting 1. e4 e5 2. f4, seizing the initiative and opening the f-file from move two.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2",
    lineCount: 40,
    searchIndex: "king's gambit 1. e4 e5 2. f4 40 repertoire lines 1. e4 gambits classic romantic assault starting 1. e4 e5 2. f4 seizing the initiative and opening the f-file from move two. king's gambit 2...exf4 system 1. e4 e5 2. f4 exf4 3. nf3 26 variations main line complete repertoire coverage after 2...exf4 building active piece play and precise tactical follow-ups. mate gambit attack pin punish castle checkmate king's gambit sidelines deviations 1. e4 e5 2. f4 d5 14 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the king's gambit. h4 f6 nxg5 nd3 gxf3 be7 bxf4 nxg4 bxg4 qxg4 d4 h5 nf2 nc3 qe6+ be2 nd5 bg4 bd6 o-o bc5 bc4 h6 d6 nf6 qe2 g5 g3 qd8 exd5 c4 bb4 rg8 bxg3 nh5 qe2+ qe7 nf6+ nxh1 bg5 mating qxd5 d3 dxe4 exd3 qxd3 cxd4 bb4+ bd2 c3 nc6 bb6 h3 qf6 fxe5",
    subCourses: [
      {
        id: "kings-gambit-2-exf4",
        courseId: "kings-gambit",
        side: "white",
        title: "King's Gambit – 2...exf4 System",
        subtitle: "1. e4 e5 2. f4 exf4 3. Nf3 (26 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...exf4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/8/4Pp2/8/PPPP2PP/RNBQKBNR w KQkq - 0 3",
        lineCount: 26,
        lineIds: ["kings-gambit-2-exf4-01","kings-gambit-2-exf4-02","kings-gambit-2-exf4-03","kings-gambit-2-exf4-04","kings-gambit-2-exf4-05","kings-gambit-2-exf4-06","kings-gambit-2-exf4-07","kings-gambit-2-exf4-08","kings-gambit-2-exf4-09","kings-gambit-2-exf4-10","kings-gambit-2-exf4-11","kings-gambit-2-exf4-12","kings-gambit-2-exf4-13","kings-gambit-2-exf4-14","kings-gambit-2-exf4-15","kings-gambit-2-exf4-16","kings-gambit-2-exf4-17","kings-gambit-2-exf4-18","kings-gambit-2-exf4-19","kings-gambit-2-exf4-20","kings-gambit-2-exf4-21","kings-gambit-2-exf4-22","kings-gambit-2-exf4-23","kings-gambit-2-exf4-24","kings-gambit-2-exf4-25","kings-gambit-2-exf4-26"],
        _module: "./lines/kings-gambit.js",
        _export: "kingsGambitSub1Lines",
        lines: []
      },
      {
        id: "kings-gambit-sidelines",
        courseId: "kings-gambit",
        side: "white",
        title: "King's Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. f4 d5 (14 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the King's Gambit.",
        previewFEN: "rnbqkbnr/ppp2ppp/8/3pp3/4PP2/8/PPPP2PP/RNBQKBNR w KQkq - 0 3",
        lineCount: 14,
        lineIds: ["kings-gambit-sidelines-01","kings-gambit-sidelines-02","kings-gambit-sidelines-03","kings-gambit-sidelines-04","kings-gambit-sidelines-05","kings-gambit-sidelines-06","kings-gambit-sidelines-07","kings-gambit-sidelines-08","kings-gambit-sidelines-09","kings-gambit-sidelines-10","kings-gambit-sidelines-11","kings-gambit-sidelines-12","kings-gambit-sidelines-13","kings-gambit-sidelines-14"],
        _module: "./lines/kings-gambit.js",
        _export: "kingsGambitSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "halloween-gambit",
    title: "Halloween Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Nxe5 (43 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Shock Four Knights players with 4. Nxe5!?, sacrificing a knight for a crushing central pawn roller.",
    previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4N3/4P3/2N5/PPPP1PPP/R1BQKB1R b KQkq - 0 4",
    lineCount: 43,
    searchIndex: "halloween gambit 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. nxe5 43 repertoire lines 1. e4 gambits shock four knights players with 4. nxe5 sacrificing a knight for a crushing central pawn roller. halloween gambit 5...ng6 system 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. nxe5 nxe5 5. d4 ng6 30 variations main line complete repertoire coverage after 5...ng6 building active piece play and precise tactical follow-ups. gambit attack evans checkmate mate castle halloween gambit 5...nc6 system 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. nxe5 nxe5 5. d4 nc6 9 variations complete repertoire coverage after 5...nc6 building active piece play and precise tactical follow-ups. halloween gambit sidelines deviations 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. nxe5 nxe5 4 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the halloween gambit. qxb7 bxc4 qc6+ rxf5 qxc7 exd6+ mating fxg5 rf7+ nxc7+ ke7 qxd6# bb5+ bd7 exd6 h4 nxh4 nd5 exf6 nxf6 re1+ bc4 bxc3+ bxc3 qe7 o-o a4 h6 b4 d5 h5 bg5 rxd8 qxc7+ nh6 g3 f4 b3 fxe5 qf7# ba3 c5 qxa8 g4 bxd3 cxd3 cxd5 f7+ kf8 bxd7+ qxd7 qxb8+ qd8 qxf7# bxe7 bxg4 f5 a6 nc5 kxd8 d6 qe2+ qe6 nb5 nfg8 nb8 kd8 nc7+ nfxd5 nxd5 be3 qxe4 bb6+ bxd6 nxf2 kxf2 re1 ng8 qxg4 qxf6",
    subCourses: [
      {
        id: "halloween-gambit-5-ng6",
        courseId: "halloween-gambit",
        side: "white",
        title: "Halloween Gambit – 5...Ng6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Nxe5 Nxe5 5. d4 Ng6 (30 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 5...Ng6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/pppp1ppp/5nn1/8/3PP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 1 6",
        lineCount: 30,
        lineIds: ["halloween-gambit-5-ng6-01","halloween-gambit-5-ng6-02","halloween-gambit-5-ng6-03","halloween-gambit-5-ng6-04","halloween-gambit-5-ng6-05","halloween-gambit-5-ng6-06","halloween-gambit-5-ng6-07","halloween-gambit-5-ng6-08","halloween-gambit-5-ng6-09","halloween-gambit-5-ng6-10","halloween-gambit-5-ng6-11","halloween-gambit-5-ng6-12","halloween-gambit-5-ng6-13","halloween-gambit-5-ng6-14","halloween-gambit-5-ng6-15","halloween-gambit-5-ng6-16","halloween-gambit-5-ng6-17","halloween-gambit-5-ng6-18","halloween-gambit-5-ng6-19","halloween-gambit-5-ng6-20","halloween-gambit-5-ng6-21","halloween-gambit-5-ng6-22","halloween-gambit-5-ng6-23","halloween-gambit-5-ng6-24","halloween-gambit-5-ng6-25","halloween-gambit-5-ng6-26","halloween-gambit-5-ng6-27","halloween-gambit-5-ng6-28","halloween-gambit-5-ng6-29","halloween-gambit-5-ng6-30"],
        _module: "./lines/halloween-gambit.js",
        _export: "halloweenGambitSub1Lines",
        lines: []
      },
      {
        id: "halloween-gambit-5-nc6",
        courseId: "halloween-gambit",
        side: "white",
        title: "Halloween Gambit – 5...Nc6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Nxe5 Nxe5 5. d4 Nc6 (9 Variations)",
        category: "1. e4 Gambits",
        description: "Complete repertoire coverage after 5...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/8/3PP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 1 6",
        lineCount: 9,
        lineIds: ["halloween-gambit-5-nc6-01","halloween-gambit-5-nc6-02","halloween-gambit-5-nc6-03","halloween-gambit-5-nc6-04","halloween-gambit-5-nc6-05","halloween-gambit-5-nc6-06","halloween-gambit-5-nc6-07","halloween-gambit-5-nc6-08","halloween-gambit-5-nc6-09"],
        _module: "./lines/halloween-gambit.js",
        _export: "halloweenGambitSub2Lines",
        lines: []
      },
      {
        id: "halloween-gambit-sidelines",
        courseId: "halloween-gambit",
        side: "white",
        title: "Halloween Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Nxe5 Nxe5 (4 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Halloween Gambit.",
        previewFEN: "r1bqkb1r/pppp1ppp/5n2/4n3/4P3/2N5/PPPP1PPP/R1BQKB1R w KQkq - 0 5",
        lineCount: 4,
        lineIds: ["halloween-gambit-sidelines-01","halloween-gambit-sidelines-02","halloween-gambit-sidelines-03","halloween-gambit-sidelines-04"],
        _module: "./lines/halloween-gambit.js",
        _export: "halloweenGambitSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "ponziani-opening",
    title: "Ponziani Opening",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. c3 (50 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Solid yet venomous 3. c3 system preparing an immediate d4 center takeover packed with hidden tactical traps.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2P2N2/PP1P1PPP/RNBQKB1R b KQkq - 0 3",
    lineCount: 50,
    searchIndex: "ponziani opening 1. e4 e5 2. nf3 nc6 3. c3 50 repertoire lines 1. e4 openings solid yet venomous 3. c3 system preparing an immediate d4 center takeover packed with hidden tactical traps. ponziani opening 3...nf6 system 1. e4 e5 2. nf3 nc6 3. c3 nf6 4. d4 22 variations main line complete repertoire coverage after 3...nf6 building active piece play and precise tactical follow-ups. pin sacrifice castle attack ponziani checkmate mate ponziani opening 3...bc5 system 1. e4 e5 2. nf3 nc6 3. c3 bc5 4. d4 exd4 5. cxd4 15 variations complete repertoire coverage after 3...bc5 building active piece play and precise tactical follow-ups. blunder trap ponziani opening 3...d6 system 1. e4 e5 2. nf3 nc6 3. c3 d6 4. d4 8 variations complete repertoire coverage after 3...d6 building active piece play and precise tactical follow-ups. ponziani opening sidelines deviations 1. e4 e5 2. nf3 nc6 3. c3 d5 5 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the ponziani opening. queen drag ambush bg5 qe8 bxh6 bxe4 qe7 o-o nd5 o-o-o nc3 h3 na5 b4 qa4+ qxe4 ng6 qg4+ exf6 cxb2 bxb2 nxe5 nxd5 qxd5 mating nxc6 bd7 nxd8 dxe5 dxc6 cxb7+ rb8 nd2 bb5 kc8 qe8# bishop heist steamroller gxf3 b6 rg1 exd6 nef5 ne4 qa4 nxd4 nce7 qxb4 nb4 bxc3+ bxc3 ng4 qd4 qxb7 ne5 f4 qb3 be3 qa6 nge7 harpoon qf3 be2 exd5 qxe4+ qxe7+ qd5",
    subCourses: [
      {
        id: "ponziani-opening-3-nf6",
        courseId: "ponziani-opening",
        side: "white",
        title: "Ponziani Opening – 3...Nf6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. c3 Nf6 4. d4 (22 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2P2N2/PP1P1PPP/RNBQKB1R w KQkq - 1 4",
        lineCount: 22,
        lineIds: ["ponziani-opening-3-nf6-01","ponziani-opening-3-nf6-02","ponziani-opening-3-nf6-03","ponziani-opening-3-nf6-04","ponziani-opening-3-nf6-05","ponziani-opening-3-nf6-06","ponziani-opening-3-nf6-07","ponziani-opening-3-nf6-08","ponziani-opening-3-nf6-09","ponziani-opening-3-nf6-10","ponziani-opening-3-nf6-11","ponziani-opening-3-nf6-12","ponziani-opening-3-nf6-13","ponziani-opening-3-nf6-14","ponziani-opening-3-nf6-15","ponziani-opening-3-nf6-16","ponziani-opening-3-nf6-17","ponziani-opening-3-nf6-18","ponziani-opening-3-nf6-19","ponziani-opening-3-nf6-20","ponziani-opening-3-nf6-21","ponziani-opening-3-nf6-22"],
        _module: "./lines/ponziani-opening.js",
        _export: "ponzianiOpeningSub1Lines",
        lines: []
      },
      {
        id: "ponziani-opening-3-bc5",
        courseId: "ponziani-opening",
        side: "white",
        title: "Ponziani Opening – 3...Bc5 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. c3 Bc5 4. d4 exd4 5. cxd4 (15 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 3...Bc5, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqk1nr/pppp1ppp/2n5/2b1p3/4P3/2P2N2/PP1P1PPP/RNBQKB1R w KQkq - 1 4",
        lineCount: 15,
        lineIds: ["ponziani-opening-3-bc5-01","ponziani-opening-3-bc5-02","ponziani-opening-3-bc5-03","ponziani-opening-3-bc5-04","ponziani-opening-3-bc5-05","ponziani-opening-3-bc5-06","ponziani-opening-3-bc5-07","ponziani-opening-3-bc5-08","ponziani-opening-3-bc5-09","ponziani-opening-3-bc5-10","ponziani-opening-3-bc5-11","ponziani-opening-3-bc5-12","ponziani-opening-3-bc5-13","ponziani-opening-3-bc5-14","ponziani-opening-3-bc5-15"],
        _module: "./lines/ponziani-opening.js",
        _export: "ponzianiOpeningSub2Lines",
        lines: []
      },
      {
        id: "ponziani-opening-3-d6",
        courseId: "ponziani-opening",
        side: "white",
        title: "Ponziani Opening – 3...d6 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. c3 d6 4. d4 (8 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 3...d6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/ppp2ppp/2np4/4p3/4P3/2P2N2/PP1P1PPP/RNBQKB1R w KQkq - 0 4",
        lineCount: 8,
        lineIds: ["ponziani-opening-3-d6-01","ponziani-opening-3-d6-02","ponziani-opening-3-d6-03","ponziani-opening-3-d6-04","ponziani-opening-3-d6-05","ponziani-opening-3-d6-06","ponziani-opening-3-d6-07","ponziani-opening-3-d6-08"],
        _module: "./lines/ponziani-opening.js",
        _export: "ponzianiOpeningSub3Lines",
        lines: []
      },
      {
        id: "ponziani-opening-sidelines",
        courseId: "ponziani-opening",
        side: "white",
        title: "Ponziani Opening – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. c3 d5 (5 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Ponziani Opening.",
        previewFEN: "r1bqkbnr/ppp2ppp/2n5/3pp3/4P3/2P2N2/PP1P1PPP/RNBQKB1R w KQkq - 0 4",
        lineCount: 5,
        lineIds: ["ponziani-opening-sidelines-01","ponziani-opening-sidelines-02","ponziani-opening-sidelines-03","ponziani-opening-sidelines-04","ponziani-opening-sidelines-05"],
        _module: "./lines/ponziani-opening.js",
        _export: "ponzianiOpeningSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "bishops-opening",
    title: "Bishop's Opening",
    subtitle: "1. e4 e5 2. Bc4 (63 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Develop the light-squared bishop immediately to c4 on move two, sidestepping Petroff theory while keeping f4 flexible.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2",
    lineCount: 63,
    searchIndex: "bishop's opening 1. e4 e5 2. bc4 63 repertoire lines 1. e4 openings develop the light-squared bishop immediately to c4 on move two sidestepping petroff theory while keeping f4 flexible. bishop's opening 2...nf6 system 1. e4 e5 2. bc4 nf6 3. d4 26 variations main line complete repertoire coverage after 2...nf6 building active piece play and precise tactical follow-ups. sacrifice attack counterattack castle mate fork checkmate bishop's opening 2...bc5 system 1. e4 e5 2. bc4 bc5 3. d4 18 variations complete repertoire coverage after 2...bc5 building active piece play and precise tactical follow-ups. punish bishop's opening 2...nc6 system 1. e4 e5 2. bc4 nc6 3. nc3 16 variations complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. vienna bishop's opening sidelines deviations 1. e4 e5 2. bc4 d6 3 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the bishop's opening. ghost gambit qxd4 kf1 o-o qxe4 nf3 ng5 d5 dxe5 bb5 nxc4 re1+ bxf7+ qe7 bb4+ ke7 bg5+ mating h3 nh6 bg5 nxe4 nxe5 qd5 exd6 be7 qxg7 bxg5 nxf2 qxf7# nc5 kxf7 qxd8 bf5 snatch copycat crusher ng5+ kf6 qxe6+ nxc7+ kd8 nxa8 ngf6 nxd4 bb3 qf6 ne2 qxc5 qh5+ ke6 qd5+ ne7 qxg5 ke8 nxe6 kg7 nxe6+ kf8 kd7 g7 grab queen heist h6 bh4 kd1 d3 bb4 nge2 nd5 nxe7+ g6 nh3 nxf6+ bd6 qf1+ bxf1 bxf2+ qf3 nd4 ne5+",
    subCourses: [
      {
        id: "bishops-opening-2-nf6",
        courseId: "bishops-opening",
        side: "white",
        title: "Bishop's Opening – 2...Nf6 System",
        subtitle: "1. e4 e5 2. Bc4 Nf6 3. d4 (26 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3",
        lineCount: 26,
        lineIds: ["bishops-opening-2-nf6-01","bishops-opening-2-nf6-02","bishops-opening-2-nf6-03","bishops-opening-2-nf6-04","bishops-opening-2-nf6-05","bishops-opening-2-nf6-06","bishops-opening-2-nf6-07","bishops-opening-2-nf6-08","bishops-opening-2-nf6-09","bishops-opening-2-nf6-10","bishops-opening-2-nf6-11","bishops-opening-2-nf6-12","bishops-opening-2-nf6-13","bishops-opening-2-nf6-14","bishops-opening-2-nf6-15","bishops-opening-2-nf6-16","bishops-opening-2-nf6-17","bishops-opening-2-nf6-18","bishops-opening-2-nf6-19","bishops-opening-2-nf6-20","bishops-opening-2-nf6-21","bishops-opening-2-nf6-22","bishops-opening-2-nf6-23","bishops-opening-2-nf6-24","bishops-opening-2-nf6-25","bishops-opening-2-nf6-26"],
        _module: "./lines/bishops-opening.js",
        _export: "bishopsOpeningSub1Lines",
        lines: []
      },
      {
        id: "bishops-opening-2-bc5",
        courseId: "bishops-opening",
        side: "white",
        title: "Bishop's Opening – 2...Bc5 System",
        subtitle: "1. e4 e5 2. Bc4 Bc5 3. d4 (18 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 2...Bc5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3",
        lineCount: 18,
        lineIds: ["bishops-opening-2-bc5-01","bishops-opening-2-bc5-02","bishops-opening-2-bc5-03","bishops-opening-2-bc5-04","bishops-opening-2-bc5-05","bishops-opening-2-bc5-06","bishops-opening-2-bc5-07","bishops-opening-2-bc5-08","bishops-opening-2-bc5-09","bishops-opening-2-bc5-10","bishops-opening-2-bc5-11","bishops-opening-2-bc5-12","bishops-opening-2-bc5-13","bishops-opening-2-bc5-14","bishops-opening-2-bc5-15","bishops-opening-2-bc5-16","bishops-opening-2-bc5-17","bishops-opening-2-bc5-18"],
        _module: "./lines/bishops-opening.js",
        _export: "bishopsOpeningSub2Lines",
        lines: []
      },
      {
        id: "bishops-opening-2-nc6",
        courseId: "bishops-opening",
        side: "white",
        title: "Bishop's Opening – 2...Nc6 System",
        subtitle: "1. e4 e5 2. Bc4 Nc6 3. Nc3 (16 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3",
        lineCount: 16,
        lineIds: ["bishops-opening-2-nc6-01","bishops-opening-2-nc6-02","bishops-opening-2-nc6-03","bishops-opening-2-nc6-04","bishops-opening-2-nc6-05","bishops-opening-2-nc6-06","bishops-opening-2-nc6-07","bishops-opening-2-nc6-08","bishops-opening-2-nc6-09","bishops-opening-2-nc6-10","bishops-opening-2-nc6-11","bishops-opening-2-nc6-12","bishops-opening-2-nc6-13","bishops-opening-2-nc6-14","bishops-opening-2-nc6-15","bishops-opening-2-nc6-16"],
        _module: "./lines/bishops-opening.js",
        _export: "bishopsOpeningSub3Lines",
        lines: []
      },
      {
        id: "bishops-opening-sidelines",
        courseId: "bishops-opening",
        side: "white",
        title: "Bishop's Opening – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Bc4 d6 (3 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Bishop's Opening.",
        previewFEN: "rnbqkbnr/ppp2ppp/3p4/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 0 3",
        lineCount: 3,
        lineIds: ["bishops-opening-sidelines-01","bishops-opening-sidelines-02","bishops-opening-sidelines-03"],
        _module: "./lines/bishops-opening.js",
        _export: "bishopsOpeningSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "center-game",
    title: "Center Game",
    subtitle: "1. e4 e5 2. d4 exd4 3. Qxd4 (32 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Open the center on move two with 2. d4 exd4 3. Qxd4, preparing rapid queenside castling and kingside attacks.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/8/3QP3/8/PPP2PPP/RNB1KBNR b KQkq - 0 3",
    lineCount: 32,
    searchIndex: "center game 1. e4 e5 2. d4 exd4 3. qxd4 32 repertoire lines 1. e4 openings open the center on move two with 2. d4 exd4 3. qxd4 preparing rapid queenside castling and kingside attacks. center game 2...exd4 system 1. e4 e5 2. d4 exd4 3. qxd4 20 variations main line complete repertoire coverage after 2...exd4 building active piece play and precise tactical follow-ups. checkmate mate pin sacrifice gambit castle attack defense endgame center game 2...nc6 system 1. e4 e5 2. d4 nc6 3. d5 4 variations complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. blunder trap center game sidelines deviations 1. e4 e5 2. d4 d6 8 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the center game. creative perpetual consistency creating threats file taken subtle but permanent edge qe3 nc3 qg3 qf6 nd5 bb4+ nf6 nf3 b6 g6 qe7 c5 qe5+ bb7 bd2 be7 nb4 qe2 qc4 simplest of traps c4 ng6 h4 nb8 bg4 dxe5 nxd4 nc5 exd6 f6 bc4 qh4",
    subCourses: [
      {
        id: "center-game-2-exd4",
        courseId: "center-game",
        side: "white",
        title: "Center Game – 2...exd4 System",
        subtitle: "1. e4 e5 2. d4 exd4 3. Qxd4 (20 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...exd4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/8/3pP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 20,
        lineIds: ["center-game-2-exd4-01","center-game-2-exd4-02","center-game-2-exd4-03","center-game-2-exd4-04","center-game-2-exd4-05","center-game-2-exd4-06","center-game-2-exd4-07","center-game-2-exd4-08","center-game-2-exd4-09","center-game-2-exd4-10","center-game-2-exd4-11","center-game-2-exd4-12","center-game-2-exd4-13","center-game-2-exd4-14","center-game-2-exd4-15","center-game-2-exd4-16","center-game-2-exd4-17","center-game-2-exd4-18","center-game-2-exd4-19","center-game-2-exd4-20"],
        _module: "./lines/center-game.js",
        _export: "centerGameSub1Lines",
        lines: []
      },
      {
        id: "center-game-2-nc6",
        courseId: "center-game",
        side: "white",
        title: "Center Game – 2...Nc6 System",
        subtitle: "1. e4 e5 2. d4 Nc6 3. d5 (4 Variations)",
        category: "1. e4 Openings",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 4,
        lineIds: ["center-game-2-nc6-01","center-game-2-nc6-02","center-game-2-nc6-03","center-game-2-nc6-04"],
        _module: "./lines/center-game.js",
        _export: "centerGameSub2Lines",
        lines: []
      },
      {
        id: "center-game-sidelines",
        courseId: "center-game",
        side: "white",
        title: "Center Game – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. d4 d6 (8 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Center Game.",
        previewFEN: "rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 8,
        lineIds: ["center-game-sidelines-01","center-game-sidelines-02","center-game-sidelines-03","center-game-sidelines-04","center-game-sidelines-05","center-game-sidelines-06","center-game-sidelines-07","center-game-sidelines-08"],
        _module: "./lines/center-game.js",
        _export: "centerGameSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "alapin-sicilian",
    title: "Alapin Sicilian",
    subtitle: "1. e4 c5 2. c3 (57 Repertoire Lines)",
    category: "1. e4 vs Sicilian",
    side: "white",
    description: "Neutralize heavy Sicilian theory with 2. c3, establishing a powerful d4 pawn center and clear strategic plans.",
    previewFEN: "rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq - 0 2",
    lineCount: 57,
    searchIndex: "alapin sicilian 1. e4 c5 2. c3 57 repertoire lines 1. e4 vs sicilian neutralize heavy sicilian theory with 2. c3 establishing a powerful d4 pawn center and clear strategic plans. alapin sicilian 2...nc6 system 1. e4 c5 2. c3 nc6 3. d4 13 variations main line complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. castle alapin sicilian 2...nf6 system 1. e4 c5 2. c3 nf6 3. e5 nd5 4. d4 11 variations complete repertoire coverage after 2...nf6 building active piece play and precise tactical follow-ups. alapin sicilian 2...d5 system 1. e4 c5 2. c3 d5 3. exd5 10 variations complete repertoire coverage after 2...d5 building active piece play and precise tactical follow-ups. alapin sicilian sidelines deviations 1. e4 c5 2. c3 e6 23 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the alapin sicilian. nce7 d6 ne5 nc3 dxe6 fxe6 bb5+ nf3 cxd4 f4 nd7 nb8 qd4 bxe6 f5 bb5 dxe5 nxe5 bc4 bb3 o-o bd7 ndb4 qb3 bg4 be2 qa4+ c4 b5 qxb5 g6 bxh7+ bxd7+ bg5 bxf6 bd3 nxd4 qg4 nfxd4 qd3 ncxd4 be6 nd4 h3 re1 nxd5 d3 na5",
    subCourses: [
      {
        id: "alapin-sicilian-2-nc6",
        courseId: "alapin-sicilian",
        side: "white",
        title: "Alapin Sicilian – 2...Nc6 System",
        subtitle: "1. e4 c5 2. c3 Nc6 3. d4 (13 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pp1ppppp/2n5/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 13,
        lineIds: ["alapin-sicilian-2-nc6-01","alapin-sicilian-2-nc6-02","alapin-sicilian-2-nc6-03","alapin-sicilian-2-nc6-04","alapin-sicilian-2-nc6-05","alapin-sicilian-2-nc6-06","alapin-sicilian-2-nc6-07","alapin-sicilian-2-nc6-08","alapin-sicilian-2-nc6-09","alapin-sicilian-2-nc6-10","alapin-sicilian-2-nc6-11","alapin-sicilian-2-nc6-12","alapin-sicilian-2-nc6-13"],
        _module: "./lines/alapin-sicilian.js",
        _export: "alapinSicilianSub1Lines",
        lines: []
      },
      {
        id: "alapin-sicilian-2-nf6",
        courseId: "alapin-sicilian",
        side: "white",
        title: "Alapin Sicilian – 2...Nf6 System",
        subtitle: "1. e4 c5 2. c3 Nf6 3. e5 Nd5 4. d4 (11 Variations)",
        category: "1. e4 vs Sicilian",
        description: "Complete repertoire coverage after 2...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pp1ppppp/5n2/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 11,
        lineIds: ["alapin-sicilian-2-nf6-01","alapin-sicilian-2-nf6-02","alapin-sicilian-2-nf6-03","alapin-sicilian-2-nf6-04","alapin-sicilian-2-nf6-05","alapin-sicilian-2-nf6-06","alapin-sicilian-2-nf6-07","alapin-sicilian-2-nf6-08","alapin-sicilian-2-nf6-09","alapin-sicilian-2-nf6-10","alapin-sicilian-2-nf6-11"],
        _module: "./lines/alapin-sicilian.js",
        _export: "alapinSicilianSub2Lines",
        lines: []
      },
      {
        id: "alapin-sicilian-2-d5",
        courseId: "alapin-sicilian",
        side: "white",
        title: "Alapin Sicilian – 2...d5 System",
        subtitle: "1. e4 c5 2. c3 d5 3. exd5 (10 Variations)",
        category: "1. e4 vs Sicilian",
        description: "Complete repertoire coverage after 2...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp2pppp/8/2pp4/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 10,
        lineIds: ["alapin-sicilian-2-d5-01","alapin-sicilian-2-d5-02","alapin-sicilian-2-d5-03","alapin-sicilian-2-d5-04","alapin-sicilian-2-d5-05","alapin-sicilian-2-d5-06","alapin-sicilian-2-d5-07","alapin-sicilian-2-d5-08","alapin-sicilian-2-d5-09","alapin-sicilian-2-d5-10"],
        _module: "./lines/alapin-sicilian.js",
        _export: "alapinSicilianSub3Lines",
        lines: []
      },
      {
        id: "alapin-sicilian-sidelines",
        courseId: "alapin-sicilian",
        side: "white",
        title: "Alapin Sicilian – Sidelines & Deviations",
        subtitle: "1. e4 c5 2. c3 e6 (23 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Alapin Sicilian.",
        previewFEN: "rnbqkbnr/pp1p1ppp/4p3/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 23,
        lineIds: ["alapin-sicilian-sidelines-01","alapin-sicilian-sidelines-02","alapin-sicilian-sidelines-03","alapin-sicilian-sidelines-04","alapin-sicilian-sidelines-05","alapin-sicilian-sidelines-06","alapin-sicilian-sidelines-07","alapin-sicilian-sidelines-08","alapin-sicilian-sidelines-09","alapin-sicilian-sidelines-10","alapin-sicilian-sidelines-11","alapin-sicilian-sidelines-12","alapin-sicilian-sidelines-13","alapin-sicilian-sidelines-14","alapin-sicilian-sidelines-15","alapin-sicilian-sidelines-16","alapin-sicilian-sidelines-17","alapin-sicilian-sidelines-18","alapin-sicilian-sidelines-19","alapin-sicilian-sidelines-20","alapin-sicilian-sidelines-21","alapin-sicilian-sidelines-22","alapin-sicilian-sidelines-23"],
        _module: "./lines/alapin-sicilian.js",
        _export: "alapinSicilianSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "smith-morra-gambit",
    title: "Smith-Morra Gambit",
    subtitle: "1. e4 c5 2. d4 cxd4 3. c3 (43 Repertoire Lines)",
    category: "1. e4 Gambits",
    side: "white",
    description: "Sacrifice a pawn against the Sicilian with 2. d4 cxd4 3. c3 for open central files and relentless piece activity.",
    previewFEN: "rnbqkbnr/pp1ppppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR b KQkq - 0 3",
    lineCount: 43,
    searchIndex: "smith-morra gambit 1. e4 c5 2. d4 cxd4 3. c3 43 repertoire lines 1. e4 gambits sacrifice a pawn against the sicilian with 2. d4 cxd4 3. c3 for open central files and relentless piece activity. smith-morra gambit 3...dxc3 system 1. e4 c5 2. d4 cxd4 3. c3 dxc3 4. nxc3 34 variations main line complete repertoire coverage after 3...dxc3 building active piece play and precise tactical follow-ups. gambit castle attack morra checkmate mate smith-morra gambit sidelines deviations 1. e4 c5 2. d4 cxd4 3. c3 nf6 9 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the smith-morra gambit. fork pin rxe5+ be7 rxe7+ bc4 a6 nf3 ne5+ ke8 nxg4 nb5 kd7 nxe5+ mating e5 hxg5 bd7 gxh6 nc6 rd1 qc7 bf4 bg4 bxf7+ nxf6+ kf8 ngxh7+ nxe5 qxd8+ kxd8 ng5 be3 o-o-o bc5 nd6+ dxe5 qxd8 nd5 bxd5 exd5 kd6 qd4 ngxe5 bxd6 bb5 rc8 bxc6 qb8 rac1 bg5 qxg5 qg8# qh5# bxe5 qg6 fxg5 nf6+ hxg6 ne7+ h4 hxg5+ nxe7+ kh8 qxh7# nxd5 declined d3 d5 qxd4 d6",
    subCourses: [
      {
        id: "smith-morra-gambit-3-dxc3",
        courseId: "smith-morra-gambit",
        side: "white",
        title: "Smith-Morra Gambit – 3...dxc3 System",
        subtitle: "1. e4 c5 2. d4 cxd4 3. c3 dxc3 4. Nxc3 (34 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...dxc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp1ppppp/8/8/4P3/2p5/PP3PPP/RNBQKBNR w KQkq - 0 4",
        lineCount: 34,
        lineIds: ["smith-morra-gambit-3-dxc3-01","smith-morra-gambit-3-dxc3-02","smith-morra-gambit-3-dxc3-03","smith-morra-gambit-3-dxc3-04","smith-morra-gambit-3-dxc3-05","smith-morra-gambit-3-dxc3-06","smith-morra-gambit-3-dxc3-07","smith-morra-gambit-3-dxc3-08","smith-morra-gambit-3-dxc3-09","smith-morra-gambit-3-dxc3-10","smith-morra-gambit-3-dxc3-11","smith-morra-gambit-3-dxc3-12","smith-morra-gambit-3-dxc3-13","smith-morra-gambit-3-dxc3-14","smith-morra-gambit-3-dxc3-15","smith-morra-gambit-3-dxc3-16","smith-morra-gambit-3-dxc3-17","smith-morra-gambit-3-dxc3-18","smith-morra-gambit-3-dxc3-19","smith-morra-gambit-3-dxc3-20","smith-morra-gambit-3-dxc3-21","smith-morra-gambit-3-dxc3-22","smith-morra-gambit-3-dxc3-23","smith-morra-gambit-3-dxc3-24","smith-morra-gambit-3-dxc3-25","smith-morra-gambit-3-dxc3-26","smith-morra-gambit-3-dxc3-27","smith-morra-gambit-3-dxc3-28","smith-morra-gambit-3-dxc3-29","smith-morra-gambit-3-dxc3-30","smith-morra-gambit-3-dxc3-31","smith-morra-gambit-3-dxc3-32","smith-morra-gambit-3-dxc3-33","smith-morra-gambit-3-dxc3-34"],
        _module: "./lines/smith-morra-gambit.js",
        _export: "smithMorraSub1Lines",
        lines: []
      },
      {
        id: "smith-morra-gambit-sidelines",
        courseId: "smith-morra-gambit",
        side: "white",
        title: "Smith-Morra Gambit – Sidelines & Deviations",
        subtitle: "1. e4 c5 2. d4 cxd4 3. c3 Nf6 (9 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Smith-Morra Gambit.",
        previewFEN: "rnbqkb1r/pp1ppppp/5n2/8/3pP3/2P5/PP3PPP/RNBQKBNR w KQkq - 1 4",
        lineCount: 9,
        lineIds: ["smith-morra-gambit-sidelines-01","smith-morra-gambit-sidelines-02","smith-morra-gambit-sidelines-03","smith-morra-gambit-sidelines-04","smith-morra-gambit-sidelines-05","smith-morra-gambit-sidelines-06","smith-morra-gambit-sidelines-07","smith-morra-gambit-sidelines-08","smith-morra-gambit-sidelines-09"],
        _module: "./lines/smith-morra-gambit.js",
        _export: "smithMorraSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "grand-prix-attack",
    title: "Grand Prix Attack",
    subtitle: "1. e4 c5 2. Nc3 Nc6 3. f4 (32 Repertoire Lines)",
    category: "1. e4 vs Sicilian",
    side: "white",
    description: "Launch an immediate kingside storm against the Sicilian with 2. Nc3 and 3. f4 targeting Black's castled king.",
    previewFEN: "r1bqkbnr/pp1ppppp/2n5/2p5/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3",
    lineCount: 32,
    searchIndex: "grand prix attack 1. e4 c5 2. nc3 nc6 3. f4 32 repertoire lines 1. e4 vs sicilian launch an immediate kingside storm against the sicilian with 2. nc3 and 3. f4 targeting black's castled king. grand prix attack 2...d6 system 1. e4 c5 2. nc3 d6 3. f4 14 variations main line complete repertoire coverage after 2...d6 building active piece play and precise tactical follow-ups. pin fianchetto attack najdorf dragon alapin reti castle trap grand prix attack 2...nc6 system 1. e4 c5 2. nc3 nc6 3. f4 6 variations complete repertoire coverage after 2...nc6 building active piece play and precise tactical follow-ups. grand prix attack 2...g6 system 1. e4 c5 2. nc3 g6 3. f4 bg7 4. nf3 5 variations complete repertoire coverage after 2...g6 building active piece play and precise tactical follow-ups. grand prix attack sidelines deviations 1. e4 c5 2. nc3 a6 7 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the grand prix attack. g3 bb5 d3 bxc6 o-o bg4 bb5+ bd7 bxd7+ e6 nxd7 h3 qxd7 bxc6+ nd7 a4 d5 e5 fxe5 nf6 nge7 nxb5 bd3 b5 2...a6 qe2 bc4",
    subCourses: [
      {
        id: "grand-prix-attack-2-d6",
        courseId: "grand-prix-attack",
        side: "white",
        title: "Grand Prix Attack – 2...d6 System",
        subtitle: "1. e4 c5 2. Nc3 d6 3. f4 (14 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...d6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp2pppp/3p4/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3",
        lineCount: 14,
        lineIds: ["grand-prix-attack-2-d6-01","grand-prix-attack-2-d6-02","grand-prix-attack-2-d6-03","grand-prix-attack-2-d6-04","grand-prix-attack-2-d6-05","grand-prix-attack-2-d6-06","grand-prix-attack-2-d6-07","grand-prix-attack-2-d6-08","grand-prix-attack-2-d6-09","grand-prix-attack-2-d6-10","grand-prix-attack-2-d6-11","grand-prix-attack-2-d6-12","grand-prix-attack-2-d6-13","grand-prix-attack-2-d6-14"],
        _module: "./lines/grand-prix-attack.js",
        _export: "grandPrixAttackSub1Lines",
        lines: []
      },
      {
        id: "grand-prix-attack-2-nc6",
        courseId: "grand-prix-attack",
        side: "white",
        title: "Grand Prix Attack – 2...Nc6 System",
        subtitle: "1. e4 c5 2. Nc3 Nc6 3. f4 (6 Variations)",
        category: "1. e4 vs Sicilian",
        description: "Complete repertoire coverage after 2...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pp1ppppp/2n5/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3",
        lineCount: 6,
        lineIds: ["grand-prix-attack-2-nc6-01","grand-prix-attack-2-nc6-02","grand-prix-attack-2-nc6-03","grand-prix-attack-2-nc6-04","grand-prix-attack-2-nc6-05","grand-prix-attack-2-nc6-06"],
        _module: "./lines/grand-prix-attack.js",
        _export: "grandPrixAttackSub2Lines",
        lines: []
      },
      {
        id: "grand-prix-attack-2-g6",
        courseId: "grand-prix-attack",
        side: "white",
        title: "Grand Prix Attack – 2...g6 System",
        subtitle: "1. e4 c5 2. Nc3 g6 3. f4 Bg7 4. Nf3 (5 Variations)",
        category: "1. e4 vs Sicilian",
        description: "Complete repertoire coverage after 2...g6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp1ppp1p/6p1/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3",
        lineCount: 5,
        lineIds: ["grand-prix-attack-2-g6-01","grand-prix-attack-2-g6-02","grand-prix-attack-2-g6-03","grand-prix-attack-2-g6-04","grand-prix-attack-2-g6-05"],
        _module: "./lines/grand-prix-attack.js",
        _export: "grandPrixAttackSub3Lines",
        lines: []
      },
      {
        id: "grand-prix-attack-sidelines",
        courseId: "grand-prix-attack",
        side: "white",
        title: "Grand Prix Attack – Sidelines & Deviations",
        subtitle: "1. e4 c5 2. Nc3 a6 (7 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Grand Prix Attack.",
        previewFEN: "rnbqkbnr/1p1ppppp/p7/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3",
        lineCount: 7,
        lineIds: ["grand-prix-attack-sidelines-01","grand-prix-attack-sidelines-02","grand-prix-attack-sidelines-03","grand-prix-attack-sidelines-04","grand-prix-attack-sidelines-05","grand-prix-attack-sidelines-06","grand-prix-attack-sidelines-07"],
        _module: "./lines/grand-prix-attack.js",
        _export: "grandPrixAttackSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "moscow-variation",
    title: "Moscow Variation",
    subtitle: "1. e4 c5 2. Nf3 d6 3. Bb5+ (13 Repertoire Lines)",
    category: "1. e4 vs Sicilian",
    side: "white",
    description: "Sidestep Najdorf and Dragon theory after 2. Nf3 d6 with 3. Bb5+, dictating the pawn structure from move three.",
    previewFEN: "rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3",
    lineCount: 13,
    searchIndex: "moscow variation 1. e4 c5 2. nf3 d6 3. bb5+ 13 repertoire lines 1. e4 vs sicilian sidestep najdorf and dragon theory after 2. nf3 d6 with 3. bb5+ dictating the pawn structure from move three. moscow variation 3...nc6 system 1. e4 c5 2. nf3 d6 3. bb5+ nc6 4. o-o bd7 5. c3 nf6 6 variations main line complete repertoire coverage after 3...nc6 building active piece play and precise tactical follow-ups. pin castle attack moscow variation 3...bd7 system 1. e4 c5 2. nf3 d6 3. bb5+ bd7 4. bxd7+ qxd7 5. o-o nc6 4 variations complete repertoire coverage after 3...bd7 building active piece play and precise tactical follow-ups. moscow variation sidelines deviations 1. e4 c5 2. nf3 d6 3. bb5+ nd7 3 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the moscow variation. d4 bxe4 bg5 bc6 bxf6 cxd4 d5 nbd2 bxb1 rxb1 bg6 re1 g6 e6 qc7 na3 3...nd7 qd3 be7 h6 nc3",
    subCourses: [
      {
        id: "moscow-variation-3-nc6",
        courseId: "moscow-variation",
        side: "white",
        title: "Moscow Variation – 3...Nc6 System",
        subtitle: "1. e4 c5 2. Nf3 d6 3. Bb5+ Nc6 4. O-O Bd7 5. c3 Nf6 (6 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...Nc6, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pp2pppp/2np4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4",
        lineCount: 6,
        lineIds: ["moscow-variation-3-nc6-01","moscow-variation-3-nc6-02","moscow-variation-3-nc6-03","moscow-variation-3-nc6-04","moscow-variation-3-nc6-05","moscow-variation-3-nc6-06"],
        _module: "./lines/moscow-variation.js",
        _export: "moscowVariationSub1Lines",
        lines: []
      },
      {
        id: "moscow-variation-3-bd7",
        courseId: "moscow-variation",
        side: "white",
        title: "Moscow Variation – 3...Bd7 System",
        subtitle: "1. e4 c5 2. Nf3 d6 3. Bb5+ Bd7 4. Bxd7+ Qxd7 5. O-O Nc6 (4 Variations)",
        category: "1. e4 vs Sicilian",
        description: "Complete repertoire coverage after 3...Bd7, building active piece play and precise tactical follow-ups.",
        previewFEN: "rn1qkbnr/pp1bpppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4",
        lineCount: 4,
        lineIds: ["moscow-variation-3-bd7-01","moscow-variation-3-bd7-02","moscow-variation-3-bd7-03","moscow-variation-3-bd7-04"],
        _module: "./lines/moscow-variation.js",
        _export: "moscowVariationSub2Lines",
        lines: []
      },
      {
        id: "moscow-variation-sidelines",
        courseId: "moscow-variation",
        side: "white",
        title: "Moscow Variation – Sidelines & Deviations",
        subtitle: "1. e4 c5 2. Nf3 d6 3. Bb5+ Nd7 (3 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Moscow Variation.",
        previewFEN: "r1bqkbnr/pp1npppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4",
        lineCount: 3,
        lineIds: ["moscow-variation-sidelines-01","moscow-variation-sidelines-02","moscow-variation-sidelines-03"],
        _module: "./lines/moscow-variation.js",
        _export: "moscowVariationSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "jobava-london",
    title: "Jobava London",
    subtitle: "1. d4 d5 2. Nc3 Nf6 3. Bf4 (23 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Dynamic 1. d4, 2. Nc3, 3. Bf4 attacking system threatening Nb5-c7 forks and rapid kingside pawn storms.",
    previewFEN: "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/2N5/PPP1PPPP/R2QKBNR b KQkq - 3 3",
    lineCount: 23,
    searchIndex: "jobava london 1. d4 d5 2. nc3 nf6 3. bf4 23 repertoire lines 1. d4 openings dynamic 1. d4 2. nc3 3. bf4 attacking system threatening nb5-c7 forks and rapid kingside pawn storms. jobava london 3...c5 system 1. d4 d5 2. nc3 nf6 3. bf4 c5 4. e4 5 variations main line complete repertoire coverage after 3...c5 building active piece play and precise tactical follow-ups. pin gambit jobava london 3...e6 system 1. d4 d5 2. nc3 nf6 3. bf4 e6 4. nb5 4 variations complete repertoire coverage after 3...e6 building active piece play and precise tactical follow-ups. fork castle attack jobava jobava london 3...c6 system 1. d4 d5 2. nc3 nf6 3. bf4 c6 4. e3 4 variations complete repertoire coverage after 3...c6 building active piece play and precise tactical follow-ups. jobava london sidelines deviations 1. d4 d5 2. nc3 nf6 3. bf4 bf5 10 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the jobava london. blunder dxc5 qxd1+ rxd1 cxd4 qxd4 qa5+ qa5 qd2 with g4 solid doubled pawns bishop pair 3..e6 transposition h4 h6 nxg6 nf3 nxe5 gxf5 dxe5 bb4 bd3 ne5 o-o nbd7 ne2 g5 h5 nxh5 rxh5 hxg6 beginner's mistake 3...nc6",
    subCourses: [
      {
        id: "jobava-london-3-c5",
        courseId: "jobava-london",
        side: "white",
        title: "Jobava London – 3...c5 System",
        subtitle: "1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e4 (5 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...c5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pp2pppp/5n2/2pp4/3P1B2/2N5/PPP1PPPP/R2QKBNR w KQkq - 0 4",
        lineCount: 5,
        lineIds: ["jobava-london-3-c5-01","jobava-london-3-c5-02","jobava-london-3-c5-03","jobava-london-3-c5-04","jobava-london-3-c5-05"],
        _module: "./lines/jobava-london.js",
        _export: "jobavaLondonSub1Lines",
        lines: []
      },
      {
        id: "jobava-london-3-e6",
        courseId: "jobava-london",
        side: "white",
        title: "Jobava London – 3...e6 System",
        subtitle: "1. d4 d5 2. Nc3 Nf6 3. Bf4 e6 4. Nb5 (4 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 3...e6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/2N5/PPP1PPPP/R2QKBNR w KQkq - 0 4",
        lineCount: 4,
        lineIds: ["jobava-london-3-e6-01","jobava-london-3-e6-02","jobava-london-3-e6-03","jobava-london-3-e6-04"],
        _module: "./lines/jobava-london.js",
        _export: "jobavaLondonSub2Lines",
        lines: []
      },
      {
        id: "jobava-london-3-c6",
        courseId: "jobava-london",
        side: "white",
        title: "Jobava London – 3...c6 System",
        subtitle: "1. d4 d5 2. Nc3 Nf6 3. Bf4 c6 4. e3 (4 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 3...c6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pp2pppp/2p2n2/3p4/3P1B2/2N5/PPP1PPPP/R2QKBNR w KQkq - 0 4",
        lineCount: 4,
        lineIds: ["jobava-london-3-c6-01","jobava-london-3-c6-02","jobava-london-3-c6-03","jobava-london-3-c6-04"],
        _module: "./lines/jobava-london.js",
        _export: "jobavaLondonSub3Lines",
        lines: []
      },
      {
        id: "jobava-london-sidelines",
        courseId: "jobava-london",
        side: "white",
        title: "Jobava London – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. Nc3 Nf6 3. Bf4 Bf5 (10 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Jobava London.",
        previewFEN: "rn1qkb1r/ppp1pppp/5n2/3p1b2/3P1B2/2N5/PPP1PPPP/R2QKBNR w KQkq - 4 4",
        lineCount: 10,
        lineIds: ["jobava-london-sidelines-01","jobava-london-sidelines-02","jobava-london-sidelines-03","jobava-london-sidelines-04","jobava-london-sidelines-05","jobava-london-sidelines-06","jobava-london-sidelines-07","jobava-london-sidelines-08","jobava-london-sidelines-09","jobava-london-sidelines-10"],
        _module: "./lines/jobava-london.js",
        _export: "jobavaLondonSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "trompowsky-attack",
    title: "Trompowsky Attack",
    subtitle: "1. d4 Nf6 2. Bg5 (42 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Provoke imbalances on move two with 1. d4 Nf6 2. Bg5, bypassing mainstream Indian Defense structures.",
    previewFEN: "rnbqkb1r/pppppppp/5n2/6B1/3P4/8/PPP1PPPP/RN1QKBNR b KQkq - 2 2",
    lineCount: 42,
    searchIndex: "trompowsky attack 1. d4 nf6 2. bg5 42 repertoire lines 1. d4 openings provoke imbalances on move two with 1. d4 nf6 2. bg5 bypassing mainstream indian defense structures. trompowsky attack 2...e6 system 1. d4 nf6 2. bg5 e6 3. e4 19 variations main line complete repertoire coverage after 2...e6 building active piece play and precise tactical follow-ups. fork pin castle attack trompowsky discovered blunder trap trompowsky attack 2...d5 system 1. d4 nf6 2. bg5 d5 3. e3 9 variations complete repertoire coverage after 2...d5 building active piece play and precise tactical follow-ups. trompowsky attack 2...ne4 system 1. d4 nf6 2. bg5 ne4 3. bf4 8 variations complete repertoire coverage after 2...ne4 building active piece play and precise tactical follow-ups. trompowsky attack sidelines deviations 1. d4 nf6 2. bg5 c5 6 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the trompowsky attack. full center first 4...nd5 bd2 e5 d6 bxf6 exd5 7...d6 exd6 cxd6 nc3 o-o nf3 6...qb4+ nd2 nb6 c3 qd2 qxd2+ bf5 exf6 dxc5 bb5+ bd7 bxd7+ c4 qa5+ f3 qb6 bc1 nd6 nge2 qd5 qc2 ne5 nh3 g6",
    subCourses: [
      {
        id: "trompowsky-attack-2-e6",
        courseId: "trompowsky-attack",
        side: "white",
        title: "Trompowsky Attack – 2...e6 System",
        subtitle: "1. d4 Nf6 2. Bg5 e6 3. e4 (19 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2...e6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/4pn2/6B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 19,
        lineIds: ["trompowsky-attack-2-e6-01","trompowsky-attack-2-e6-02","trompowsky-attack-2-e6-03","trompowsky-attack-2-e6-04","trompowsky-attack-2-e6-05","trompowsky-attack-2-e6-06","trompowsky-attack-2-e6-07","trompowsky-attack-2-e6-08","trompowsky-attack-2-e6-09","trompowsky-attack-2-e6-10","trompowsky-attack-2-e6-11","trompowsky-attack-2-e6-12","trompowsky-attack-2-e6-13","trompowsky-attack-2-e6-14","trompowsky-attack-2-e6-15","trompowsky-attack-2-e6-16","trompowsky-attack-2-e6-17","trompowsky-attack-2-e6-18","trompowsky-attack-2-e6-19"],
        _module: "./lines/trompowsky-attack.js",
        _export: "trompowskyAttackSub1Lines",
        lines: []
      },
      {
        id: "trompowsky-attack-2-d5",
        courseId: "trompowsky-attack",
        side: "white",
        title: "Trompowsky Attack – 2...d5 System",
        subtitle: "1. d4 Nf6 2. Bg5 d5 3. e3 (9 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 2...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp1pppp/5n2/3p2B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 9,
        lineIds: ["trompowsky-attack-2-d5-01","trompowsky-attack-2-d5-02","trompowsky-attack-2-d5-03","trompowsky-attack-2-d5-04","trompowsky-attack-2-d5-05","trompowsky-attack-2-d5-06","trompowsky-attack-2-d5-07","trompowsky-attack-2-d5-08","trompowsky-attack-2-d5-09"],
        _module: "./lines/trompowsky-attack.js",
        _export: "trompowskyAttackSub2Lines",
        lines: []
      },
      {
        id: "trompowsky-attack-2-ne4",
        courseId: "trompowsky-attack",
        side: "white",
        title: "Trompowsky Attack – 2...Ne4 System",
        subtitle: "1. d4 Nf6 2. Bg5 Ne4 3. Bf4 (8 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 2...Ne4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppppppp/8/6B1/3Pn3/8/PPP1PPPP/RN1QKBNR w KQkq - 3 3",
        lineCount: 8,
        lineIds: ["trompowsky-attack-2-ne4-01","trompowsky-attack-2-ne4-02","trompowsky-attack-2-ne4-03","trompowsky-attack-2-ne4-04","trompowsky-attack-2-ne4-05","trompowsky-attack-2-ne4-06","trompowsky-attack-2-ne4-07","trompowsky-attack-2-ne4-08"],
        _module: "./lines/trompowsky-attack.js",
        _export: "trompowskyAttackSub3Lines",
        lines: []
      },
      {
        id: "trompowsky-attack-sidelines",
        courseId: "trompowsky-attack",
        side: "white",
        title: "Trompowsky Attack – Sidelines & Deviations",
        subtitle: "1. d4 Nf6 2. Bg5 c5 (6 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Trompowsky Attack.",
        previewFEN: "rnbqkb1r/pp1ppppp/5n2/2p3B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 6,
        lineIds: ["trompowsky-attack-sidelines-01","trompowsky-attack-sidelines-02","trompowsky-attack-sidelines-03","trompowsky-attack-sidelines-04","trompowsky-attack-sidelines-05","trompowsky-attack-sidelines-06"],
        _module: "./lines/trompowsky-attack.js",
        _export: "trompowskyAttackSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "english-opening",
    title: "English Opening",
    subtitle: "1. c4 e5 2. g3 (109 Repertoire Lines)",
    category: "Flank Openings",
    side: "white",
    description: "Hypermodern flank weapon starting 1. c4 across Reversed Dragon 2. g3, Symmetrical Mastery, and Botvinnik structures.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/2P5/6P1/PP1PPP1P/RNBQKBNR b KQkq - 0 2",
    lineCount: 109,
    searchIndex: "english opening 1. c4 e5 2. g3 109 repertoire lines flank openings hypermodern flank weapon starting 1. c4 across reversed dragon 2. g3 symmetrical mastery and botvinnik structures. english opening 1. c4 e5 2. g3 reversed dragon 1. c4 e5 2. g3 50 variations main line exert relentless long-diagonal pressure on d5 with bg2 nc3 and queenside b4 expansion. fianchetto castle attack english opening symmetrical classical systems 1. c4 53 variations positional master complete english repertoire against symmetrical 1... c5 1... nf6 and 1... e6 setups. pin defense fork dragon checkmate mate english opening botvinnik system 1. c4 e5 2. nc3 nc6 3. g3 g6 4. bg2 bg7 6 variations strategic system establish the classic c4-d3-e4 pawn triangle supporting f4 kingside breaks and d5 control. o-o nb6 be7 d4 nf3 nxc3 bxc3 e3 exf3 bb5 bc5 d6 bg5 qa4+ 4...d5 be6 nxb4 nd5 exd4 qxd4 ne2 cxd5 bd7 qb3 f5 a3 nge7 ne4 nbc3 dxc4 qxc4 qxd5 h3 bh5 g4 nxe5 nd4 ng5 bxe2 qxe2 re8 nxd4 bg4 a5 b5 loose bishop trap central steamroll punch heist b7 ne5 bd3 3...g6 qa5 qe5+ qe7 qxc7 3...nf6 3...d6 bb4 qg4 h4 qxg7 nfd7 qc2 qc6 mating b6 qe2+ ng8 bf5 dxe5 bxf3 gxf3 ne7 exf6 nxd7 h5 f3 qf5 kf8 bf4 na4 early queen's exchange vs ...d5 develops ...bc5 ...c6 immediate space advantage after",
    subCourses: [
      {
        id: "english-1c4-e5-2g3",
        courseId: "english-opening",
        side: "white",
        title: "English Opening – 1. c4 e5 2. g3 Reversed Dragon",
        subtitle: "1. c4 e5 2. g3 (50 Variations)",
        category: "Main Line",
        description: "Exert relentless long-diagonal pressure on d5 with Bg2, Nc3, and queenside b4 expansion.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/6P1/PP1PPPBP/RNBQK1NR b KQkq - 2 3",
        lineCount: 50,
        lineIds: ["english-1c4-e5-2g3-01","english-1c4-e5-2g3-02","english-1c4-e5-2g3-03","english-1c4-e5-2g3-04","english-1c4-e5-2g3-05","english-1c4-e5-2g3-06","english-1c4-e5-2g3-07","english-1c4-e5-2g3-08","english-1c4-e5-2g3-09","english-1c4-e5-2g3-10","english-1c4-e5-2g3-11","english-1c4-e5-2g3-12","english-1c4-e5-2g3-13","english-1c4-e5-2g3-14","english-1c4-e5-2g3-15","english-1c4-e5-2g3-16","english-1c4-e5-2g3-17","english-1c4-e5-2g3-18","english-1c4-e5-2g3-19","english-1c4-e5-2g3-20","english-1c4-e5-2g3-21","english-1c4-e5-2g3-22","english-1c4-e5-2g3-23","english-1c4-e5-2g3-24","english-1c4-e5-2g3-25","english-1c4-e5-2g3-26","english-1c4-e5-2g3-27","english-1c4-e5-2g3-28","english-1c4-e5-2g3-29","english-1c4-e5-2g3-30","english-1c4-e5-2g3-31","english-1c4-e5-2g3-32","english-1c4-e5-2g3-33","english-1c4-e5-2g3-34","english-1c4-e5-2g3-35","english-1c4-e5-2g3-36","english-1c4-e5-2g3-37","english-1c4-e5-2g3-38","english-1c4-e5-2g3-39","english-1c4-e5-2g3-40","english-1c4-e5-2g3-41","english-1c4-e5-2g3-42","english-1c4-e5-2g3-43","english-1c4-e5-2g3-44","english-1c4-e5-2g3-45","english-1c4-e5-2g3-46","english-1c4-e5-2g3-47","english-1c4-e5-2g3-48","english-1c4-e5-2g3-49","english-1c4-e5-2g3-50"],
        _module: "./lines/english-opening.js",
        _export: "englishReversedDragonLines",
        lines: []
      },
      {
        id: "english-mastery-systems",
        courseId: "english-opening",
        side: "white",
        title: "English Opening – Symmetrical & Classical Systems",
        subtitle: "1. c4 (53 Variations)",
        category: "Positional Master",
        description: "Complete English repertoire against Symmetrical 1... c5, 1... Nf6, and 1... e6 setups.",
        previewFEN: "rnbqkbnr/pp1ppppp/8/2p5/2P5/2N5/PP1PPPPP/R1BQKBNR b KQkq - 1 2",
        lineCount: 53,
        lineIds: ["english-mastery-systems-01","english-mastery-systems-02","english-mastery-systems-03","english-mastery-systems-04","english-mastery-systems-05","english-mastery-systems-06","english-mastery-systems-07","english-mastery-systems-08","english-mastery-systems-09","english-mastery-systems-10","english-mastery-systems-11","english-mastery-systems-12","english-mastery-systems-13","english-mastery-systems-14","english-mastery-systems-15","english-mastery-systems-16","english-mastery-systems-17","english-mastery-systems-18","english-mastery-systems-19","english-mastery-systems-20","english-mastery-systems-21","english-mastery-systems-22","english-mastery-systems-23","english-mastery-systems-24","english-mastery-systems-25","english-mastery-systems-26","english-mastery-systems-27","english-mastery-systems-28","english-mastery-systems-29","english-mastery-systems-30","english-mastery-systems-31","english-mastery-systems-32","english-mastery-systems-33","english-mastery-systems-34","english-mastery-systems-35","english-mastery-systems-36","english-mastery-systems-37","english-mastery-systems-38","english-mastery-systems-39","english-mastery-systems-40","english-mastery-systems-41","english-mastery-systems-42","english-mastery-systems-43","english-mastery-systems-44","english-mastery-systems-45","english-mastery-systems-46","english-mastery-systems-47","english-mastery-systems-48","english-mastery-systems-49","english-mastery-systems-50","english-mastery-systems-51","english-mastery-systems-52","english-mastery-systems-53"],
        _module: "./lines/english-opening.js",
        _export: "englishMasteryLines",
        lines: []
      },
      {
        id: "english-botvinnik",
        courseId: "english-opening",
        side: "white",
        title: "English Opening – Botvinnik System",
        subtitle: "1. c4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 (6 Variations)",
        category: "Strategic System",
        description: "Establish the classic c4-d3-e4 pawn triangle supporting f4 kingside breaks and d5 control.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/2P5/2N3P1/PP1PPP1P/R1BQKBNR b KQkq - 0 3",
        lineCount: 6,
        lineIds: ["english-botvinnik-01","english-botvinnik-02","english-botvinnik-03","english-botvinnik-04","english-botvinnik-05","english-botvinnik-06"],
        _module: "./lines/english-opening.js",
        _export: "englishBotvinnikLines",
        lines: []
      }
    ]
  },
  {
    id: "catalan-opening",
    title: "Catalan Opening",
    subtitle: "1. d4 Nf6 2. c4 e6 3. g3 (6 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Combine Queen's Gambit central control with the lethal g2 fianchetto bishop slicing across the h1-a8 diagonal.",
    previewFEN: "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR b KQkq - 0 3",
    lineCount: 6,
    searchIndex: "catalan opening 1. d4 nf6 2. c4 e6 3. g3 6 repertoire lines 1. d4 openings combine queen's gambit central control with the lethal g2 fianchetto bishop slicing across the h1-a8 diagonal. catalan opening core repertoire 1. d4 d5 2. c4 e6 3. nf3 nf6 4. g3 6 variations focused core variations and tactical ideas in the catalan opening. pin gambit castle catalan fork fianchetto attack trap 4...nc6 5.bg2 be7 closed 6...b6 hanging pawns c6 bd6 4...c6 8.nbd2 9.e4 7...b6 ba6 4...b6 5...nxd5",
    subCourses: [
      {
        id: "catalan-opening-main",
        courseId: "catalan-opening",
        side: "white",
        title: "Catalan Opening – Core Repertoire",
        subtitle: "1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. g3 (6 Variations)",
        category: "1. d4 Openings",
        description: "Focused core variations and tactical ideas in the Catalan Opening.",
        previewFEN: "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq - 0 4",
        lineCount: 6,
        lineIds: ["catalan-opening-main-01","catalan-opening-main-02","catalan-opening-main-03","catalan-opening-main-04","catalan-opening-main-05","catalan-opening-main-06"],
        _module: "./lines/catalan-opening.js",
        _export: "catalanOpeningSub1Lines",
        lines: []
      }
    ]
  },
  {
    id: "reti-opening",
    title: "Réti Opening",
    subtitle: "1. Nf3 d5 2. c4 (26 Repertoire Lines)",
    category: "Flank Openings",
    side: "white",
    description: "Flexible hypermodern 1. Nf3 repertoire fighting for central dominance from the flanks with c4 and g3.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R b KQkq - 0 2",
    lineCount: 26,
    searchIndex: "r ti opening 1. nf3 d5 2. c4 26 repertoire lines flank openings flexible hypermodern 1. nf3 repertoire fighting for central dominance from the flanks with c4 and g3. r ti opening 1...d5 system 1. nf3 d5 2. g3 16 variations main line complete repertoire coverage after 1...d5 building active piece play and precise tactical follow-ups. fianchetto attack reti pin discovered castle catalan endgame r ti opening sidelines deviations 1. nf3 nf6 2. g3 g6 10 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the r ti opening. ne5 nxe5 dxe5 bf5 bg2 e6 o-o be3 bc5 bxc5 qxb3 axb3 nc6 d4 cxd4 nxd4 bg4 c6 bg7 cxd5 c5 d3 b3 nc3 d6 e4 b6 3...dxc4 nb8 3...g6 3...nc6",
    subCourses: [
      {
        id: "reti-opening-1-d5",
        courseId: "reti-opening",
        side: "white",
        title: "Réti Opening – 1...d5 System",
        subtitle: "1. Nf3 d5 2. g3 (16 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 1...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2",
        lineCount: 16,
        lineIds: ["reti-opening-1-d5-01","reti-opening-1-d5-02","reti-opening-1-d5-03","reti-opening-1-d5-04","reti-opening-1-d5-05","reti-opening-1-d5-06","reti-opening-1-d5-07","reti-opening-1-d5-08","reti-opening-1-d5-09","reti-opening-1-d5-10","reti-opening-1-d5-11","reti-opening-1-d5-12","reti-opening-1-d5-13","reti-opening-1-d5-14","reti-opening-1-d5-15","reti-opening-1-d5-16"],
        _module: "./lines/reti-opening.js",
        _export: "retiOpeningSub1Lines",
        lines: []
      },
      {
        id: "reti-opening-sidelines",
        courseId: "reti-opening",
        side: "white",
        title: "Réti Opening – Sidelines & Deviations",
        subtitle: "1. Nf3 Nf6 2. g3 g6 (10 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Réti Opening.",
        previewFEN: "rnbqkb1r/pppppp1p/5np1/8/8/5NP1/PPPPPP1P/RNBQKB1R w KQkq - 0 3",
        lineCount: 10,
        lineIds: ["reti-opening-sidelines-01","reti-opening-sidelines-02","reti-opening-sidelines-03","reti-opening-sidelines-04","reti-opening-sidelines-05","reti-opening-sidelines-06","reti-opening-sidelines-07","reti-opening-sidelines-08","reti-opening-sidelines-09","reti-opening-sidelines-10"],
        _module: "./lines/reti-opening.js",
        _export: "retiOpeningSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "nimzo-larsen-attack",
    title: "Nimzo-Larsen Attack",
    subtitle: "1. b3 e5 2. Bb2 (33 Repertoire Lines)",
    category: "Flank Openings",
    side: "white",
    description: "Control the long light-square diagonal from move one with 1. b3 and 2. Bb2.",
    previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/PBPPPPPP/RN1QKBNR b KQkq - 1 2",
    lineCount: 33,
    searchIndex: "nimzo-larsen attack 1. b3 e5 2. bb2 33 repertoire lines flank openings control the long light-square diagonal from move one with 1. b3 and 2. bb2. nimzo-larsen attack 1...e5 system 1. b3 e5 2. bb2 nc6 3. nf3 12 variations main line complete repertoire coverage after 1...e5 building active piece play and precise tactical follow-ups. fianchetto castle endgame attack counterattack pin trap nimzo-larsen attack 1...d5 system 1. b3 d5 2. bb2 10 variations complete repertoire coverage after 1...d5 building active piece play and precise tactical follow-ups. checkmate mate nimzo-larsen attack 1...g6 system 1. b3 g6 2. bb2 nf6 3. nf3 bg7 4. d4 o-o 5. nbd2 5 variations complete repertoire coverage after 1...g6 building active piece play and precise tactical follow-ups. nimzo-larsen attack sidelines deviations 1. b3 nf6 2. bb2 g6 6 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the nimzo-larsen attack. dxc6 fxe2 qxe2+ bxc6 exf3 fxg2 bxg2 nce7 ng5 nc3 bf5 nd5 mating c5 qd2 c4 bxf6 nd4 nxc6 exd3 bxd3 dxc4 bxc4 bd6 e3 bd3 bg4 bb5 g3 dxc5 b6 cxd5 cxd4 dxe6 exd5 ne5 e4 nbd7 a3 qa5 dxe5 3...d5",
    subCourses: [
      {
        id: "nimzo-larsen-attack-1-e5",
        courseId: "nimzo-larsen-attack",
        side: "white",
        title: "Nimzo-Larsen Attack – 1...e5 System",
        subtitle: "1. b3 e5 2. Bb2 Nc6 3. Nf3 (12 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 1...e5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR w KQkq - 0 2",
        lineCount: 12,
        lineIds: ["nimzo-larsen-attack-1-e5-01","nimzo-larsen-attack-1-e5-02","nimzo-larsen-attack-1-e5-03","nimzo-larsen-attack-1-e5-04","nimzo-larsen-attack-1-e5-05","nimzo-larsen-attack-1-e5-06","nimzo-larsen-attack-1-e5-07","nimzo-larsen-attack-1-e5-08","nimzo-larsen-attack-1-e5-09","nimzo-larsen-attack-1-e5-10","nimzo-larsen-attack-1-e5-11","nimzo-larsen-attack-1-e5-12"],
        _module: "./lines/nimzo-larsen-attack.js",
        _export: "nimzoLarsenSub1Lines",
        lines: []
      },
      {
        id: "nimzo-larsen-attack-1-d5",
        courseId: "nimzo-larsen-attack",
        side: "white",
        title: "Nimzo-Larsen Attack – 1...d5 System",
        subtitle: "1. b3 d5 2. Bb2 (10 Variations)",
        category: "Flank Openings",
        description: "Complete repertoire coverage after 1...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/8/1P6/P1PPPPPP/RNBQKBNR w KQkq - 0 2",
        lineCount: 10,
        lineIds: ["nimzo-larsen-attack-1-d5-01","nimzo-larsen-attack-1-d5-02","nimzo-larsen-attack-1-d5-03","nimzo-larsen-attack-1-d5-04","nimzo-larsen-attack-1-d5-05","nimzo-larsen-attack-1-d5-06","nimzo-larsen-attack-1-d5-07","nimzo-larsen-attack-1-d5-08","nimzo-larsen-attack-1-d5-09","nimzo-larsen-attack-1-d5-10"],
        _module: "./lines/nimzo-larsen-attack.js",
        _export: "nimzoLarsenSub2Lines",
        lines: []
      },
      {
        id: "nimzo-larsen-attack-1-g6",
        courseId: "nimzo-larsen-attack",
        side: "white",
        title: "Nimzo-Larsen Attack – 1...g6 System",
        subtitle: "1. b3 g6 2. Bb2 Nf6 3. Nf3 Bg7 4. d4 O-O 5. Nbd2 (5 Variations)",
        category: "Flank Openings",
        description: "Complete repertoire coverage after 1...g6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppppp1p/6p1/8/8/1P6/P1PPPPPP/RNBQKBNR w KQkq - 0 2",
        lineCount: 5,
        lineIds: ["nimzo-larsen-attack-1-g6-01","nimzo-larsen-attack-1-g6-02","nimzo-larsen-attack-1-g6-03","nimzo-larsen-attack-1-g6-04","nimzo-larsen-attack-1-g6-05"],
        _module: "./lines/nimzo-larsen-attack.js",
        _export: "nimzoLarsenSub3Lines",
        lines: []
      },
      {
        id: "nimzo-larsen-attack-sidelines",
        courseId: "nimzo-larsen-attack",
        side: "white",
        title: "Nimzo-Larsen Attack – Sidelines & Deviations",
        subtitle: "1. b3 Nf6 2. Bb2 g6 (6 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Nimzo-Larsen Attack.",
        previewFEN: "rnbqkb1r/pppppp1p/5np1/8/8/1P6/PBPPPPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 6,
        lineIds: ["nimzo-larsen-attack-sidelines-01","nimzo-larsen-attack-sidelines-02","nimzo-larsen-attack-sidelines-03","nimzo-larsen-attack-sidelines-04","nimzo-larsen-attack-sidelines-05","nimzo-larsen-attack-sidelines-06"],
        _module: "./lines/nimzo-larsen-attack.js",
        _export: "nimzoLarsenSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "spanish-four-knights",
    title: "Spanish Four Knights",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 (94 Repertoire Lines)",
    category: "1. e4 Openings",
    side: "white",
    description: "Classical 1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 mastery paired with prophylactic 4. a3 systems and tactical traps.",
    previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 5 4",
    lineCount: 94,
    searchIndex: "spanish four knights 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. bb5 94 repertoire lines 1. e4 openings classical 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. bb5 mastery paired with prophylactic 4. a3 systems and tactical traps. spanish four knights 4. bb5 mastery tricks 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. bb5 61 variations main line outplay symmetrical 4... bb4 rubinstein 4... nd4 and metger setups with deep tactical precision. blunder attack mate pin discovered castle checkmate four knights 4. a3 prophylactic system 1. e4 e5 2. nf3 nc6 3. nc3 nf6 4. a3 33 variations positional weapon deny ...bb4 completely and transition smoothly into favorable reversed sicilian and central structures. fork sacrifice defense nxe5 qd4 o-o qxe4 re1 qf5 ng3 qa5 bxd4 qxd4 dxe5 nxc6 bd6 nxd4 nd5 bxf6 qxf6 be3 nxe4 qh5+ g6 qd5+ rae1 re7 bxf2+ kxf2 bg4 bxc6 qe7 qe2 bc5 d5 qg6 nh4 kg3 d6 dxc5 nxb5 nxc7+ d3 bxc3 qd5 rxf2 bxf3 qxf3 bxc6+ be2 bg5 gxf6 nxf7 f4 bd3 a6 be6 kg8 qd5# mating bxe4 ba5 qd7 qxe7+ ne7 qc4 a4 qd8 nbd4 rg8 qh5 ng6 ne4 qa4 h6 bh4 qxd8+ kg1 h3 ne2 exd4 bc4 bg7 exf6 nxf6 qxg6+ nxd7 dxc6 qxd8 qd6 nxc3 qxe5+ h4 h5 be7 bf5 n8e7 re1+",
    subCourses: [
      {
        id: "spanish-four-knights-mastery",
        courseId: "spanish-four-knights",
        side: "white",
        title: "Spanish Four Knights – 4. Bb5 Mastery & Tricks",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 (61 Variations)",
        category: "Main Line",
        description: "Outplay Symmetrical 4... Bb4, Rubinstein 4... Nd4, and Metger setups with deep tactical precision.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 5 4",
        lineCount: 61,
        lineIds: ["spanish-four-knights-mastery-01","spanish-four-knights-mastery-02","spanish-four-knights-mastery-03","spanish-four-knights-mastery-04","spanish-four-knights-mastery-05","spanish-four-knights-mastery-06","spanish-four-knights-mastery-07","spanish-four-knights-mastery-08","spanish-four-knights-mastery-09","spanish-four-knights-mastery-10","spanish-four-knights-mastery-11","spanish-four-knights-mastery-12","spanish-four-knights-mastery-13","spanish-four-knights-mastery-14","spanish-four-knights-mastery-15","spanish-four-knights-mastery-16","spanish-four-knights-mastery-17","spanish-four-knights-mastery-18","spanish-four-knights-mastery-19","spanish-four-knights-mastery-20","spanish-four-knights-mastery-21","spanish-four-knights-mastery-22","spanish-four-knights-mastery-23","spanish-four-knights-mastery-24","spanish-four-knights-mastery-25","spanish-four-knights-mastery-26","spanish-four-knights-mastery-27","spanish-four-knights-mastery-28","spanish-four-knights-mastery-29","spanish-four-knights-mastery-30","spanish-four-knights-mastery-31","spanish-four-knights-mastery-32","spanish-four-knights-mastery-33","spanish-four-knights-mastery-34","spanish-four-knights-mastery-35","spanish-four-knights-mastery-36","spanish-four-knights-mastery-37","spanish-four-knights-mastery-38","spanish-four-knights-mastery-39","spanish-four-knights-mastery-40","spanish-four-knights-mastery-41","spanish-four-knights-mastery-42","spanish-four-knights-mastery-43","spanish-four-knights-mastery-44","spanish-four-knights-mastery-45","spanish-four-knights-mastery-46","spanish-four-knights-mastery-47","spanish-four-knights-mastery-48","spanish-four-knights-mastery-49","spanish-four-knights-mastery-50","spanish-four-knights-mastery-51","spanish-four-knights-mastery-52","spanish-four-knights-mastery-53","spanish-four-knights-mastery-54","spanish-four-knights-mastery-55","spanish-four-knights-mastery-56","spanish-four-knights-mastery-57","spanish-four-knights-mastery-58","spanish-four-knights-mastery-59","spanish-four-knights-mastery-60","spanish-four-knights-mastery-61"],
        _module: "./lines/spanish-four-knights.js",
        _export: "spanishFourKnightsMasteryLines",
        lines: []
      },
      {
        id: "four-knights-4a3",
        courseId: "spanish-four-knights",
        side: "white",
        title: "Four Knights – 4. a3 Prophylactic System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. a3 (33 Variations)",
        category: "Positional Weapon",
        description: "Deny ...Bb4 completely and transition smoothly into favorable Reversed Sicilian and central structures.",
        previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/P1N2N2/1PPP1PPP/R1BQKB1R b KQkq - 0 4",
        lineCount: 33,
        lineIds: ["four-knights-4a3-01","four-knights-4a3-02","four-knights-4a3-03","four-knights-4a3-04","four-knights-4a3-05","four-knights-4a3-06","four-knights-4a3-07","four-knights-4a3-08","four-knights-4a3-09","four-knights-4a3-10","four-knights-4a3-11","four-knights-4a3-12","four-knights-4a3-13","four-knights-4a3-14","four-knights-4a3-15","four-knights-4a3-16","four-knights-4a3-17","four-knights-4a3-18","four-knights-4a3-19","four-knights-4a3-20","four-knights-4a3-21","four-knights-4a3-22","four-knights-4a3-23","four-knights-4a3-24","four-knights-4a3-25","four-knights-4a3-26","four-knights-4a3-27","four-knights-4a3-28","four-knights-4a3-29","four-knights-4a3-30","four-knights-4a3-31","four-knights-4a3-32","four-knights-4a3-33"],
        _module: "./lines/spanish-four-knights.js",
        _export: "fourKnightsA3Lines",
        lines: []
      }
    ]
  },
  {
    id: "zukertort-opening",
    title: "Zukertort Opening",
    subtitle: "1. Nf3 d5 2. e3 (5 Repertoire Lines)",
    category: "Flank Openings",
    side: "white",
    description: "Flexible 1. Nf3 opening keeping center pawn structures open for dynamic transposition and piece coordination.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/8/4PN2/PPPP1PPP/RNBQKB1R b KQkq - 0 2",
    lineCount: 5,
    searchIndex: "zukertort opening 1. nf3 d5 2. e3 5 repertoire lines flank openings flexible 1. nf3 opening keeping center pawn structures open for dynamic transposition and piece coordination. zukertort opening core repertoire 1. d4 d5 2. nf3 nf6 3. e3 e6 4. bd3 c5 5. b3 5 variations focused core variations and tactical ideas in the zukertort opening. pin castle attack pillsbury ring knight e5 black checks bb4+ trades dark squared bishop captures f4 storm",
    subCourses: [
      {
        id: "zukertort-opening-main",
        courseId: "zukertort-opening",
        side: "white",
        title: "Zukertort Opening – Core Repertoire",
        subtitle: "1. d4 d5 2. Nf3 Nf6 3. e3 e6 4. Bd3 c5 5. b3 (5 Variations)",
        category: "Flank Openings",
        description: "Focused core variations and tactical ideas in the Zukertort Opening.",
        previewFEN: "rnbqkb1r/pp3ppp/4pn2/2pp4/3P4/1P1BPN2/P1P2PPP/RNBQK2R b KQkq - 0 5",
        lineCount: 5,
        lineIds: ["zukertort-opening-main-01","zukertort-opening-main-02","zukertort-opening-main-03","zukertort-opening-main-04","zukertort-opening-main-05"],
        _module: "./lines/zukertort-opening.js",
        _export: "zukertortOpeningSub1Lines",
        lines: []
      }
    ]
  },
  {
    id: "d4-repertoire",
    title: "1. d4 Repertoire",
    subtitle: "1. d4 d5 2. c4 (38 Repertoire Lines)",
    category: "1. d4 Openings",
    side: "white",
    description: "Complete practical 1. d4 weapon covering Queen's Gambit Accepted, Slav, Triangle, and Indian setups.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
    lineCount: 38,
    searchIndex: "1. d4 repertoire 1. d4 d5 2. c4 38 repertoire lines 1. d4 openings complete practical 1. d4 weapon covering queen's gambit accepted slav triangle and indian setups. 1. d4 repertoire 1...d5 system 1. d4 d5 2. c4 13 variations main line complete repertoire coverage after 1...d5 building active piece play and precise tactical follow-ups. mate pin discovered gambit castle attack tarrasch catalan carlsen fianchetto checkmate 1. d4 repertoire 1...nf6 system 1. d4 nf6 2. c4 12 variations complete repertoire coverage after 1...nf6 building active piece play and precise tactical follow-ups. 1. d4 repertoire sidelines deviations 1. d4 e6 2. c4 d5 13 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the 1. d4 repertoire. failed semi cool vs qga with ...bb4+ simple 7.b3 solid bf4 nc6 e3 cxd5 nxd5 nf3 mating e5 dxe5 bf5 qxd5 nc3 be3 o-o na4 bxg1 rxg1 b5 cxb5 d6 ne4 qc2 exd4 nxd4 cxd4 bb4+ kf2 bb4 c5 c6 e4 3...g6 bg7 3...nf6 bg5 3...e6 bd3 g6",
    subCourses: [
      {
        id: "d4-repertoire-1-d5",
        courseId: "d4-repertoire",
        side: "white",
        title: "1. d4 Repertoire – 1...d5 System",
        subtitle: "1. d4 d5 2. c4 (13 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 1...d5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2",
        lineCount: 13,
        lineIds: ["d4-repertoire-1-d5-01","d4-repertoire-1-d5-02","d4-repertoire-1-d5-03","d4-repertoire-1-d5-04","d4-repertoire-1-d5-05","d4-repertoire-1-d5-06","d4-repertoire-1-d5-07","d4-repertoire-1-d5-08","d4-repertoire-1-d5-09","d4-repertoire-1-d5-10","d4-repertoire-1-d5-11","d4-repertoire-1-d5-12","d4-repertoire-1-d5-13"],
        _module: "./lines/d4-repertoire.js",
        _export: "d4RepertoireSub1Lines",
        lines: []
      },
      {
        id: "d4-repertoire-1-nf6",
        courseId: "d4-repertoire",
        side: "white",
        title: "1. d4 Repertoire – 1...Nf6 System",
        subtitle: "1. d4 Nf6 2. c4 (12 Variations)",
        category: "1. d4 Openings",
        description: "Complete repertoire coverage after 1...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2",
        lineCount: 12,
        lineIds: ["d4-repertoire-1-nf6-01","d4-repertoire-1-nf6-02","d4-repertoire-1-nf6-03","d4-repertoire-1-nf6-04","d4-repertoire-1-nf6-05","d4-repertoire-1-nf6-06","d4-repertoire-1-nf6-07","d4-repertoire-1-nf6-08","d4-repertoire-1-nf6-09","d4-repertoire-1-nf6-10","d4-repertoire-1-nf6-11","d4-repertoire-1-nf6-12"],
        _module: "./lines/d4-repertoire.js",
        _export: "d4RepertoireSub2Lines",
        lines: []
      },
      {
        id: "d4-repertoire-sidelines",
        courseId: "d4-repertoire",
        side: "white",
        title: "1. d4 Repertoire – Sidelines & Deviations",
        subtitle: "1. d4 e6 2. c4 d5 (13 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the 1. d4 Repertoire.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
        lineCount: 13,
        lineIds: ["d4-repertoire-sidelines-01","d4-repertoire-sidelines-02","d4-repertoire-sidelines-03","d4-repertoire-sidelines-04","d4-repertoire-sidelines-05","d4-repertoire-sidelines-06","d4-repertoire-sidelines-07","d4-repertoire-sidelines-08","d4-repertoire-sidelines-09","d4-repertoire-sidelines-10","d4-repertoire-sidelines-11","d4-repertoire-sidelines-12","d4-repertoire-sidelines-13"],
        _module: "./lines/d4-repertoire.js",
        _export: "d4RepertoireSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "counter-caro-kann",
    title: "Counter the Caro-Kann",
    subtitle: "1. e4 c6 2. d4 d5 (30 Repertoire Lines)",
    category: "1. e4 Counter-Systems",
    side: "white",
    description: "Aggressive White lines engineered to dismantle the Caro-Kann Defense (1. e4 c6) and seize central initiative.",
    previewFEN: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 30,
    searchIndex: "counter the caro-kann 1. e4 c6 2. d4 d5 30 repertoire lines 1. e4 counter-systems aggressive white lines engineered to dismantle the caro-kann defense 1. e4 c6 and seize central initiative. counter the caro-kann 3...bf5 system 1. e4 c6 2. d4 d5 3. e5 bf5 4. h4 21 variations main line complete repertoire coverage after 3...bf5 building active piece play and precise tactical follow-ups. trap attack kan checkmate mate sacrifice blunder fork castle counter the caro-kann 3...c5 system 1. e4 c6 2. d4 d5 3. e5 c5 4. dxc5 9 variations complete repertoire coverage after 3...c5 building active piece play and precise tactical follow-ups. with 4... e6 h6 mating nc3 bb4 ne2 ne5 nxe5 fxe5 nd7 cxd5 f4 nf3 ne5+ kc8 nf7 c4 dxc4 bxc4 ne7 bg5 ke8 qg6# c3 qb5 nf7+ kc7 bxd2 qc8 qa4+ nc6 qxg4 a4 nc4 be3 bxf3 qxf3 qd7 bb5 ke7 rc8 nbd2",
    subCourses: [
      {
        id: "counter-caro-kann-3-bf5",
        courseId: "counter-caro-kann",
        side: "white",
        title: "Counter the Caro-Kann – 3...Bf5 System",
        subtitle: "1. e4 c6 2. d4 d5 3. e5 Bf5 4. h4 (21 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...Bf5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rn1qkbnr/pp2pppp/2p5/3pPb2/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 1 4",
        lineCount: 21,
        lineIds: ["counter-caro-kann-3-bf5-01","counter-caro-kann-3-bf5-02","counter-caro-kann-3-bf5-03","counter-caro-kann-3-bf5-04","counter-caro-kann-3-bf5-05","counter-caro-kann-3-bf5-06","counter-caro-kann-3-bf5-07","counter-caro-kann-3-bf5-08","counter-caro-kann-3-bf5-09","counter-caro-kann-3-bf5-10","counter-caro-kann-3-bf5-11","counter-caro-kann-3-bf5-12","counter-caro-kann-3-bf5-13","counter-caro-kann-3-bf5-14","counter-caro-kann-3-bf5-15","counter-caro-kann-3-bf5-16","counter-caro-kann-3-bf5-17","counter-caro-kann-3-bf5-18","counter-caro-kann-3-bf5-19","counter-caro-kann-3-bf5-20","counter-caro-kann-3-bf5-21"],
        _module: "./lines/counter-caro-kann.js",
        _export: "counterCaroKannSub1Lines",
        lines: []
      },
      {
        id: "counter-caro-kann-3-c5",
        courseId: "counter-caro-kann",
        side: "white",
        title: "Counter the Caro-Kann – 3...c5 System",
        subtitle: "1. e4 c6 2. d4 d5 3. e5 c5 4. dxc5 (9 Variations)",
        category: "1. e4 Counter-Systems",
        description: "Complete repertoire coverage after 3...c5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp2pppp/8/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        lineCount: 9,
        lineIds: ["counter-caro-kann-3-c5-01","counter-caro-kann-3-c5-02","counter-caro-kann-3-c5-03","counter-caro-kann-3-c5-04","counter-caro-kann-3-c5-05","counter-caro-kann-3-c5-06","counter-caro-kann-3-c5-07","counter-caro-kann-3-c5-08","counter-caro-kann-3-c5-09"],
        _module: "./lines/counter-caro-kann.js",
        _export: "counterCaroKannSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "counter-french",
    title: "Counter the French",
    subtitle: "1. e4 e6 2. d4 d5 (30 Repertoire Lines)",
    category: "1. e4 Counter-Systems",
    side: "white",
    description: "Sharp, space-gaining White repertoire designed to suffocate Black's pieces in the French Defense (1. e4 e6).",
    previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 30,
    searchIndex: "counter the french 1. e4 e6 2. d4 d5 30 repertoire lines 1. e4 counter-systems sharp space-gaining white repertoire designed to suffocate black's pieces in the french defense 1. e4 e6 . counter the french 3...dxe4 system 1. e4 e6 2. d4 d5 3. nc3 dxe4 4. nxe4 8 variations main line complete repertoire coverage after 3...dxe4 building active piece play and precise tactical follow-ups. pin castle attack defense counterattack tarrasch counter the french 3...bb4 system 1. e4 e6 2. d4 d5 3. nc3 bb4 4. e5 8 variations complete repertoire coverage after 3...bb4 building active piece play and precise tactical follow-ups. counter the french 3...nf6 system 1. e4 e6 2. d4 d5 3. nc3 nf6 4. e5 7 variations complete repertoire coverage after 3...nf6 building active piece play and precise tactical follow-ups. checkmate mate sacrifice blunder trap endgame counter the french sidelines deviations 1. e4 e6 2. d4 d5 3. nc3 c5 7 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the counter the french. nf3 bd6 bg5 nc6 be3 be7 bd7 h6 bd3 qd8 ne2 nbc6 f4 ne7 a3 cxd4 axb4 bxc3 qg4 qc7 o-o dxc3 qxg7 nxd4 nxb4 cxb4 a6 qd2 ne4 dxc5 bxc5 qxd5 bb5+ qe2+",
    subCourses: [
      {
        id: "counter-french-3-dxe4",
        courseId: "counter-french",
        side: "white",
        title: "Counter the French – 3...dxe4 System",
        subtitle: "1. e4 e6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 (8 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3...dxe4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/8/3Pp3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4",
        lineCount: 8,
        lineIds: ["counter-french-3-dxe4-01","counter-french-3-dxe4-02","counter-french-3-dxe4-03","counter-french-3-dxe4-04","counter-french-3-dxe4-05","counter-french-3-dxe4-06","counter-french-3-dxe4-07","counter-french-3-dxe4-08"],
        _module: "./lines/counter-french.js",
        _export: "counterFrenchSub1Lines",
        lines: []
      },
      {
        id: "counter-french-3-bb4",
        courseId: "counter-french",
        side: "white",
        title: "Counter the French – 3...Bb4 System",
        subtitle: "1. e4 e6 2. d4 d5 3. Nc3 Bb4 4. e5 (8 Variations)",
        category: "1. e4 Counter-Systems",
        description: "Complete repertoire coverage after 3...Bb4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 2 4",
        lineCount: 8,
        lineIds: ["counter-french-3-bb4-01","counter-french-3-bb4-02","counter-french-3-bb4-03","counter-french-3-bb4-04","counter-french-3-bb4-05","counter-french-3-bb4-06","counter-french-3-bb4-07","counter-french-3-bb4-08"],
        _module: "./lines/counter-french.js",
        _export: "counterFrenchSub2Lines",
        lines: []
      },
      {
        id: "counter-french-3-nf6",
        courseId: "counter-french",
        side: "white",
        title: "Counter the French – 3...Nf6 System",
        subtitle: "1. e4 e6 2. d4 d5 3. Nc3 Nf6 4. e5 (7 Variations)",
        category: "1. e4 Counter-Systems",
        description: "Complete repertoire coverage after 3...Nf6, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 2 4",
        lineCount: 7,
        lineIds: ["counter-french-3-nf6-01","counter-french-3-nf6-02","counter-french-3-nf6-03","counter-french-3-nf6-04","counter-french-3-nf6-05","counter-french-3-nf6-06","counter-french-3-nf6-07"],
        _module: "./lines/counter-french.js",
        _export: "counterFrenchSub3Lines",
        lines: []
      },
      {
        id: "counter-french-sidelines",
        courseId: "counter-french",
        side: "white",
        title: "Counter the French – Sidelines & Deviations",
        subtitle: "1. e4 e6 2. d4 d5 3. Nc3 c5 (7 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Counter the French.",
        previewFEN: "rnbqkbnr/pp3ppp/4p3/2pp4/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4",
        lineCount: 7,
        lineIds: ["counter-french-sidelines-01","counter-french-sidelines-02","counter-french-sidelines-03","counter-french-sidelines-04","counter-french-sidelines-05","counter-french-sidelines-06","counter-french-sidelines-07"],
        _module: "./lines/counter-french.js",
        _export: "counterFrenchSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "counter-scandinavian",
    title: "Counter the Scandinavian",
    subtitle: "1. e4 d5 2. exd5 Qxd5 3. Nc3 (85 Repertoire Lines)",
    category: "1. e4 Counter-Systems",
    side: "white",
    description: "Complete White punishment repertoire against both Scandinavian Main Lines (2... Qxd5) and 2... Nf6 sidelines.",
    previewFEN: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3",
    lineCount: 85,
    searchIndex: "counter the scandinavian 1. e4 d5 2. exd5 qxd5 3. nc3 85 repertoire lines 1. e4 counter-systems complete white punishment repertoire against both scandinavian main lines 2... qxd5 and 2... nf6 sidelines. counter the scandinavian main lines 1. e4 d5 2. exd5 qxd5 3. nc3 47 variations main line punish early queen sorties with rapid development and relentless central tempos. discovered sacrifice castle attack defense blunder pin checkmate mate trap punish counter the scandinavian sidelines gambits 1. e4 d5 2. exd5 nf6 38 variations sideline refutation refute modern 2... nf6 icelandic and portuguese gambit tries with clean central superiority. vs ne3 o-o-o bg2 e6 o-o qxb2 ncd5 nc4 qb4 a3 qa6 h4 h3 bh5 g4 nf3 bg4 a6 nxd5 be7 bf4 bb5+ c6 axb4 h6 ne5 nb5 be3 qe2 rb1 bd2 bc4 qh5 hxg4 ba4 bg5 bg6 nbd7 bxf3 qxf3 qb6 na4 nb4 ng5 h5 be4 nxe4 mating rh3 nxf6+ gxf6 nxg4 bxc2 kd8 bd5 qf3 nh4 rhe1 nd7 3...qd8 4...nf6 5...e6 5...bg4 6...bh5 6...bxf3 5...nc6 4...bf5 bf5 a4 g6 a5 be2 qg6 c4 qe5+ nc6 d4 d3 bxc6 dxc6 bxe2 qxe2 qb3 nb6 qc8 g3 nxc6 bxc6+ bxd1 c7+ bd3 bd7 c5 qb4+ b6 qa5+",
    subCourses: [
      {
        id: "counter-scandinavian-main",
        courseId: "counter-scandinavian",
        side: "white",
        title: "Counter the Scandinavian – Main Lines",
        subtitle: "1. e4 d5 2. exd5 Qxd5 3. Nc3 (47 Variations)",
        category: "Main Line",
        description: "Punish early queen sorties with rapid development and relentless central tempos.",
        previewFEN: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3",
        lineCount: 47,
        lineIds: ["counter-scandinavian-main-01","counter-scandinavian-main-02","counter-scandinavian-main-03","counter-scandinavian-main-04","counter-scandinavian-main-05","counter-scandinavian-main-06","counter-scandinavian-main-07","counter-scandinavian-main-08","counter-scandinavian-main-09","counter-scandinavian-main-10","counter-scandinavian-main-11","counter-scandinavian-main-12","counter-scandinavian-main-13","counter-scandinavian-main-14","counter-scandinavian-main-15","counter-scandinavian-main-16","counter-scandinavian-main-17","counter-scandinavian-main-18","counter-scandinavian-main-19","counter-scandinavian-main-20","counter-scandinavian-main-21","counter-scandinavian-main-22","counter-scandinavian-main-23","counter-scandinavian-main-24","counter-scandinavian-main-25","counter-scandinavian-main-26","counter-scandinavian-main-27","counter-scandinavian-main-28","counter-scandinavian-main-29","counter-scandinavian-main-30","counter-scandinavian-main-31","counter-scandinavian-main-32","counter-scandinavian-main-33","counter-scandinavian-main-34","counter-scandinavian-main-35","counter-scandinavian-main-36","counter-scandinavian-main-37","counter-scandinavian-main-38","counter-scandinavian-main-39","counter-scandinavian-main-40","counter-scandinavian-main-41","counter-scandinavian-main-42","counter-scandinavian-main-43","counter-scandinavian-main-44","counter-scandinavian-main-45","counter-scandinavian-main-46","counter-scandinavian-main-47"],
        _module: "./lines/counter-scandinavian.js",
        _export: "counterScandinavianMainLines",
        lines: []
      },
      {
        id: "counter-scandinavian-sidelines",
        courseId: "counter-scandinavian",
        side: "white",
        title: "Counter the Scandinavian – Sidelines & Gambits",
        subtitle: "1. e4 d5 2. exd5 Nf6 (38 Variations)",
        category: "Sideline Refutation",
        description: "Refute Modern 2... Nf6, Icelandic, and Portuguese gambit tries with clean central superiority.",
        previewFEN: "rnbqkb1r/ppp1pppp/5n2/3P4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 38,
        lineIds: ["counter-scandinavian-sidelines-01","counter-scandinavian-sidelines-02","counter-scandinavian-sidelines-03","counter-scandinavian-sidelines-04","counter-scandinavian-sidelines-05","counter-scandinavian-sidelines-06","counter-scandinavian-sidelines-07","counter-scandinavian-sidelines-08","counter-scandinavian-sidelines-09","counter-scandinavian-sidelines-10","counter-scandinavian-sidelines-11","counter-scandinavian-sidelines-12","counter-scandinavian-sidelines-13","counter-scandinavian-sidelines-14","counter-scandinavian-sidelines-15","counter-scandinavian-sidelines-16","counter-scandinavian-sidelines-17","counter-scandinavian-sidelines-18","counter-scandinavian-sidelines-19","counter-scandinavian-sidelines-20","counter-scandinavian-sidelines-21","counter-scandinavian-sidelines-22","counter-scandinavian-sidelines-23","counter-scandinavian-sidelines-24","counter-scandinavian-sidelines-25","counter-scandinavian-sidelines-26","counter-scandinavian-sidelines-27","counter-scandinavian-sidelines-28","counter-scandinavian-sidelines-29","counter-scandinavian-sidelines-30","counter-scandinavian-sidelines-31","counter-scandinavian-sidelines-32","counter-scandinavian-sidelines-33","counter-scandinavian-sidelines-34","counter-scandinavian-sidelines-35","counter-scandinavian-sidelines-36","counter-scandinavian-sidelines-37","counter-scandinavian-sidelines-38"],
        _module: "./lines/counter-scandinavian.js",
        _export: "counterScandinavianSidelineLines",
        lines: []
      }
    ]
  },
  {
    id: "sicilian-defense",
    title: "Sicilian Defense",
    subtitle: "1. e4 c5 (315 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Asymmetric counter-attacking mastery against 1. e4 spanning the Najdorf, Dragon, Sicilian Kan, Four Knights, and O'Kelly variations.",
    previewFEN: "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
    lineCount: 315,
    searchIndex: "sicilian defense 1. e4 c5 315 repertoire lines black defenses asymmetric counter-attacking mastery against 1. e4 spanning the najdorf dragon sicilian kan four knights and o'kelly variations. sicilian defense najdorf variation 1. e4 c5 2. nf3 d6 3. d4 cxd4 4. nxd4 nf6 5. nc3 a6 121 variations main line dynamic counterplay with 5... a6 controlling b5 and preparing ...e5 and queenside expansion. attack castle gambit morra sicilian defense dragon open mastery 1. e4 c5 2. nf3 d6 3. d4 cxd4 4. nxd4 nf6 5. nc3 g6 66 variations sharp attack unleash the fianchettoed dragon bishop on g7 with ferocious counter-attacks down the c-file. pin dragon carlsen sacrifice mate fork checkmate sicilian defense kan variation 1. e4 c5 2. nf3 e6 3. d4 cxd4 4. nxd4 a6 52 variations flexible counter flexible resilient structure creating unbalanced positions with ...qc7 ...b5 and ...bb7. defense kan punish fianchetto sicilian defense four knights variation 1. e4 c5 2. nf3 e6 3. d4 cxd4 4. nxd4 nf6 5. nc3 nc6 46 variations tactical counter rapid knight development putting immediate pressure on e4 and inviting dynamic ...bb4 pins. counterattack discovered sicilian defense o'kelly variation 2... a6 1. e4 c5 2. nf3 a6 30 variations sideline weapon take white out of mainline theory on move two with a tricky practical 2... a6 repertoire. trap starting bg5 6...e6 bd3 be7 3...g6 6...nc6 bc4 nb6 5...nf6 re1 7...be7 o-o 10...be7 nd5 nxd5 5...e6 nge7 be6 4...bg7 d3 11...g6 o-o-o 4...e6 bxc6 6...e5 nf5 bxf5 8...o-o be3 qd2 h6 nb3 2...nc6 g3 8...dxe5 dxe5 qxd1+ fxe5 be2 7...nbd7 bb5 nd4 7...b5 7...d5 8...nbd7 8...be7 4...qxd7 c4 5...d6 exd6 qxd6 7...qc8 qf3 5...a6 8...d4 8...be6 h3 6...d6 f4 7...be6 a4 7...qb6 bxf6 gxf6 nde2 kb1 nbd7 6...a6 d5 8...h5 7...h5 a3 kh1 9...nbd7 bxd5 ng3 9...o-o 8...h6 h4 f5 qe2 8...qxb2 qa3 bg7 na5 g4 a5 10...nbd7 2...d6 bb5+ bd7 7...nb6 kick bite eviction 8...ng4 bf4 16...qxc3 g5 qa1+ 8...kf8 3...nf6 nxe3 5...h6 nxe4 7...o-o 3...cxd4 qxd4 7...nxd4 nxb5 10...dxe5 qxd8+ kxd8 6...bg7 5...be7 11...be6 nxe6 fxe6 nxc6 ng4 7...ng4 10...nc6 bxd4 11...nxf1 rhxf1 12...b5 8...qb6 8...nc6 9...bd7 h5 12...qa5 nxf3 9...d5 exd5 9...nxe4 nd7 qxe3+ 10...rc8 nh5 20...bf5 bxc2 qa5 15...rce8 17...nxd5 qxd5 13...a5 bxa4 nxf7 kxf7 14...a4 exf6 rc8 bf5 hxg6 fxg6 6...nf6 5...qc7 3...a6 2...cxd4 2...e6 3...qxd5 2...d5 dxc3 5...cxd4 qa4+ 6...qc7 4...a6 bc5 3...e6 na3 qd6 b6 6...bb4 8...bxc6 cxd5 11...bb4 be5 9...qc7 rb8 5...nc6 15...nd4+ kxf2 nxe4+ 8...nxe4 qd3 bxc3+ 8...qxd5 10...qd8 nc7 10...ng4 qe2+ 10...h5 10...qa5 axb4 qxa1 bb4+ qxc6 qd4 dxc6 10...qc7 nd6+ bxd6 10...d6 11...qa5+ 11...bxd6 ba6 bd6 qb6 ne3 nd6 bxf2+ mating 12...bxf2+ bd2 qxe5 10...qb8 kf8 cxd6 14...qc5 nxf6 bg4+ nxe5 qa5+ 8...d5 bxc3 bxd2+ 4...ra7 3...b5 5...d5 dxe4 bxf3 2...a6 3...nc6 5...e5 nc2 qxb2",
    subCourses: [
      {
        id: "sicilian-najdorf",
        courseId: "sicilian-defense",
        side: "black",
        title: "Sicilian Defense – Najdorf Variation",
        subtitle: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 (121 Variations)",
        category: "Main Line",
        description: "Dynamic counterplay with 5... a6 controlling b5 and preparing ...e5 and queenside expansion.",
        previewFEN: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
        lineCount: 121,
        lineIds: ["sicilian-najdorf-01","sicilian-najdorf-02","sicilian-najdorf-03","sicilian-najdorf-04","sicilian-najdorf-05","sicilian-najdorf-06","sicilian-najdorf-07","sicilian-najdorf-08","sicilian-najdorf-09","sicilian-najdorf-10","sicilian-najdorf-11","sicilian-najdorf-12","sicilian-najdorf-13","sicilian-najdorf-14","sicilian-najdorf-15","sicilian-najdorf-16","sicilian-najdorf-17","sicilian-najdorf-18","sicilian-najdorf-19","sicilian-najdorf-20","sicilian-najdorf-21","sicilian-najdorf-22","sicilian-najdorf-23","sicilian-najdorf-24","sicilian-najdorf-25","sicilian-najdorf-26","sicilian-najdorf-27","sicilian-najdorf-28","sicilian-najdorf-29","sicilian-najdorf-30","sicilian-najdorf-31","sicilian-najdorf-32","sicilian-najdorf-33","sicilian-najdorf-34","sicilian-najdorf-35","sicilian-najdorf-36","sicilian-najdorf-37","sicilian-najdorf-38","sicilian-najdorf-39","sicilian-najdorf-40","sicilian-najdorf-41","sicilian-najdorf-42","sicilian-najdorf-43","sicilian-najdorf-44","sicilian-najdorf-45","sicilian-najdorf-46","sicilian-najdorf-47","sicilian-najdorf-48","sicilian-najdorf-49","sicilian-najdorf-50","sicilian-najdorf-51","sicilian-najdorf-52","sicilian-najdorf-53","sicilian-najdorf-54","sicilian-najdorf-55","sicilian-najdorf-56","sicilian-najdorf-57","sicilian-najdorf-58","sicilian-najdorf-59","sicilian-najdorf-60","sicilian-najdorf-61","sicilian-najdorf-62","sicilian-najdorf-63","sicilian-najdorf-64","sicilian-najdorf-65","sicilian-najdorf-66","sicilian-najdorf-67","sicilian-najdorf-68","sicilian-najdorf-69","sicilian-najdorf-70","sicilian-najdorf-71","sicilian-najdorf-72","sicilian-najdorf-73","sicilian-najdorf-74","sicilian-najdorf-75","sicilian-najdorf-76","sicilian-najdorf-77","sicilian-najdorf-78","sicilian-najdorf-79","sicilian-najdorf-80","sicilian-najdorf-81","sicilian-najdorf-82","sicilian-najdorf-83","sicilian-najdorf-84","sicilian-najdorf-85","sicilian-najdorf-86","sicilian-najdorf-87","sicilian-najdorf-88","sicilian-najdorf-89","sicilian-najdorf-90","sicilian-najdorf-91","sicilian-najdorf-92","sicilian-najdorf-93","sicilian-najdorf-94","sicilian-najdorf-95","sicilian-najdorf-96","sicilian-najdorf-97","sicilian-najdorf-98","sicilian-najdorf-99","sicilian-najdorf-100","sicilian-najdorf-101","sicilian-najdorf-102","sicilian-najdorf-103","sicilian-najdorf-104","sicilian-najdorf-105","sicilian-najdorf-106","sicilian-najdorf-107","sicilian-najdorf-108","sicilian-najdorf-109","sicilian-najdorf-110","sicilian-najdorf-111","sicilian-najdorf-112","sicilian-najdorf-113","sicilian-najdorf-114","sicilian-najdorf-115","sicilian-najdorf-116","sicilian-najdorf-117","sicilian-najdorf-118","sicilian-najdorf-119","sicilian-najdorf-120","sicilian-najdorf-121"],
        _module: "./lines/sicilian-defense.js",
        _export: "sicilianNajdorfLines",
        lines: []
      },
      {
        id: "sicilian-dragon",
        courseId: "sicilian-defense",
        side: "black",
        title: "Sicilian Defense – Dragon & Open Mastery",
        subtitle: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 (66 Variations)",
        category: "Sharp Attack",
        description: "Unleash the fianchettoed Dragon bishop on g7 with ferocious counter-attacks down the c-file.",
        previewFEN: "rnbqkb1r/pp2pp1p/3p1np1/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
        lineCount: 66,
        lineIds: ["sicilian-dragon-01","sicilian-dragon-02","sicilian-dragon-03","sicilian-dragon-04","sicilian-dragon-05","sicilian-dragon-06","sicilian-dragon-07","sicilian-dragon-08","sicilian-dragon-09","sicilian-dragon-10","sicilian-dragon-11","sicilian-dragon-12","sicilian-dragon-13","sicilian-dragon-14","sicilian-dragon-15","sicilian-dragon-16","sicilian-dragon-17","sicilian-dragon-18","sicilian-dragon-19","sicilian-dragon-20","sicilian-dragon-21","sicilian-dragon-22","sicilian-dragon-23","sicilian-dragon-24","sicilian-dragon-25","sicilian-dragon-26","sicilian-dragon-27","sicilian-dragon-28","sicilian-dragon-29","sicilian-dragon-30","sicilian-dragon-31","sicilian-dragon-32","sicilian-dragon-33","sicilian-dragon-34","sicilian-dragon-35","sicilian-dragon-36","sicilian-dragon-37","sicilian-dragon-38","sicilian-dragon-39","sicilian-dragon-40","sicilian-dragon-41","sicilian-dragon-42","sicilian-dragon-43","sicilian-dragon-44","sicilian-dragon-45","sicilian-dragon-46","sicilian-dragon-47","sicilian-dragon-48","sicilian-dragon-49","sicilian-dragon-50","sicilian-dragon-51","sicilian-dragon-52","sicilian-dragon-53","sicilian-dragon-54","sicilian-dragon-55","sicilian-dragon-56","sicilian-dragon-57","sicilian-dragon-58","sicilian-dragon-59","sicilian-dragon-60","sicilian-dragon-61","sicilian-dragon-62","sicilian-dragon-63","sicilian-dragon-64","sicilian-dragon-65","sicilian-dragon-66"],
        _module: "./lines/sicilian-defense.js",
        _export: "sicilianDragonLines",
        lines: []
      },
      {
        id: "sicilian-kan",
        courseId: "sicilian-defense",
        side: "black",
        title: "Sicilian Defense – Kan Variation",
        subtitle: "1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 a6 (52 Variations)",
        category: "Flexible Counter",
        description: "Flexible, resilient structure creating unbalanced positions with ...Qc7, ...b5, and ...Bb7.",
        previewFEN: "rnbqkbnr/1p1p1ppp/p3p3/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
        lineCount: 52,
        lineIds: ["sicilian-kan-01","sicilian-kan-02","sicilian-kan-03","sicilian-kan-04","sicilian-kan-05","sicilian-kan-06","sicilian-kan-07","sicilian-kan-08","sicilian-kan-09","sicilian-kan-10","sicilian-kan-11","sicilian-kan-12","sicilian-kan-13","sicilian-kan-14","sicilian-kan-15","sicilian-kan-16","sicilian-kan-17","sicilian-kan-18","sicilian-kan-19","sicilian-kan-20","sicilian-kan-21","sicilian-kan-22","sicilian-kan-23","sicilian-kan-24","sicilian-kan-25","sicilian-kan-26","sicilian-kan-27","sicilian-kan-28","sicilian-kan-29","sicilian-kan-30","sicilian-kan-31","sicilian-kan-32","sicilian-kan-33","sicilian-kan-34","sicilian-kan-35","sicilian-kan-36","sicilian-kan-37","sicilian-kan-38","sicilian-kan-39","sicilian-kan-40","sicilian-kan-41","sicilian-kan-42","sicilian-kan-43","sicilian-kan-44","sicilian-kan-45","sicilian-kan-46","sicilian-kan-47","sicilian-kan-48","sicilian-kan-49","sicilian-kan-50","sicilian-kan-51","sicilian-kan-52"],
        _module: "./lines/sicilian-defense.js",
        _export: "sicilianKanLines",
        lines: []
      },
      {
        id: "sicilian-four-knights",
        courseId: "sicilian-defense",
        side: "black",
        title: "Sicilian Defense – Four Knights Variation",
        subtitle: "1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 Nc6 (46 Variations)",
        category: "Tactical Counter",
        description: "Rapid knight development putting immediate pressure on e4 and inviting dynamic ...Bb4 pins.",
        previewFEN: "r1bqkb1r/pp1p1ppp/2n1pn2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 3 6",
        lineCount: 46,
        lineIds: ["sicilian-four-knights-01","sicilian-four-knights-02","sicilian-four-knights-03","sicilian-four-knights-04","sicilian-four-knights-05","sicilian-four-knights-06","sicilian-four-knights-07","sicilian-four-knights-08","sicilian-four-knights-09","sicilian-four-knights-10","sicilian-four-knights-11","sicilian-four-knights-12","sicilian-four-knights-13","sicilian-four-knights-14","sicilian-four-knights-15","sicilian-four-knights-16","sicilian-four-knights-17","sicilian-four-knights-18","sicilian-four-knights-19","sicilian-four-knights-20","sicilian-four-knights-21","sicilian-four-knights-22","sicilian-four-knights-23","sicilian-four-knights-24","sicilian-four-knights-25","sicilian-four-knights-26","sicilian-four-knights-27","sicilian-four-knights-28","sicilian-four-knights-29","sicilian-four-knights-30","sicilian-four-knights-31","sicilian-four-knights-32","sicilian-four-knights-33","sicilian-four-knights-34","sicilian-four-knights-35","sicilian-four-knights-36","sicilian-four-knights-37","sicilian-four-knights-38","sicilian-four-knights-39","sicilian-four-knights-40","sicilian-four-knights-41","sicilian-four-knights-42","sicilian-four-knights-43","sicilian-four-knights-44","sicilian-four-knights-45","sicilian-four-knights-46"],
        _module: "./lines/sicilian-defense.js",
        _export: "sicilianFourKnightsLines",
        lines: []
      },
      {
        id: "sicilian-okelly",
        courseId: "sicilian-defense",
        side: "black",
        title: "Sicilian Defense – O'Kelly Variation (2... a6)",
        subtitle: "1. e4 c5 2. Nf3 a6 (30 Variations)",
        category: "Sideline Weapon",
        description: "Take White out of mainline theory on move two with a tricky, practical 2... a6 repertoire.",
        previewFEN: "rnbqkbnr/1p1ppppp/p7/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
        lineCount: 30,
        lineIds: ["sicilian-okelly-01","sicilian-okelly-02","sicilian-okelly-03","sicilian-okelly-04","sicilian-okelly-05","sicilian-okelly-06","sicilian-okelly-07","sicilian-okelly-08","sicilian-okelly-09","sicilian-okelly-10","sicilian-okelly-11","sicilian-okelly-12","sicilian-okelly-13","sicilian-okelly-14","sicilian-okelly-15","sicilian-okelly-16","sicilian-okelly-17","sicilian-okelly-18","sicilian-okelly-19","sicilian-okelly-20","sicilian-okelly-21","sicilian-okelly-22","sicilian-okelly-23","sicilian-okelly-24","sicilian-okelly-25","sicilian-okelly-26","sicilian-okelly-27","sicilian-okelly-28","sicilian-okelly-29","sicilian-okelly-30"],
        _module: "./lines/sicilian-defense.js",
        _export: "sicilianOkellyLines",
        lines: []
      }
    ]
  },
  {
    id: "caro-kann",
    title: "Caro-Kann Defense",
    subtitle: "1. e4 c6 2. d4 d5 (127 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Ultra-solid 1. e4 c6 repertoire combining Classical/Tartakower mainlines, Advance ...c5 counterbreaks, and complete gambit refutations.",
    previewFEN: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 127,
    searchIndex: "caro-kann defense 1. e4 c6 2. d4 d5 127 repertoire lines black defenses ultra-solid 1. e4 c6 repertoire combining classical tartakower mainlines advance ...c5 counterbreaks and complete gambit refutations. caro-kann classical tartakower 3. nc3 3. nd2 1. e4 c6 2. d4 d5 3. nc3 dxe4 4. nxe4 20 variations main line solid piece development and structural counterplay against 3. nc3 3. nd2 and alien gambit sacrifices. mate pin gambit blunder attack alien kan castle caro-kann advance variation 3. e5 1. e4 c6 2. d4 d5 3. e5 62 variations dynamic counter strike immediately at white's central pawn chain with ...c5 and active light-squared bishop play. trap endgame fork discovered defense caro-kann exchange two knights sidelines 1. e4 c6 2. d4 d5 3. exd5 cxd5 45 variations positional refutations master the exchange panov-botvinnik two knights 2. nf3 fantasy 3. f3 and hillbilly attacks. 7.c5 tactical 3.nc3 castles queenside our h5 kingside 3.nd2 5.ng3 d3 5...exf6 bd6 o-o bg4 re1 be6 bd3 bc4 ng3 e6 bf5 5...h6 n5f3 re8 h3 4...nf6 qxd4 9...h5 h4 5...h5 3...dxe4 nf6 be3 nd7 8...nge7 nf5 3...c5 cxd4 4...cxd4 nc6 6...ne7 bb5 4...e6 bxc5 a3 b4 4.nf3 5.nxd4 4.c3 7.be2 5.bb5 5.qxd4 4.dxc5 5.be3 center heist b2 snatch takedown 9...qb6 qxb2 5...bg4 qa5+ 11...e6 ne7 7...bg4 be2 6...bg4 7...bxf3 qxf3 nxd4 5...e6 bxc6+ bxc6 7...qb6 qb3 bg7 9...qa5 nxc6 10...be7 bxf3 gxf3 qb6 8...qxb2 na3 qxa3 5...nh6 7...e6 a5 6...a5 bb2 axb4 8...rc8 7...a5 bd2 qxb3 dxc5 ne2 b5 nxe5 f4 a6 6...e6 f6 9...rb8 qxa7 c4 bd7 qd2 4...nc6 3...cxd5 bb5+ bb3 5...nf6 6...bg7 nxd5 4...bb4 2...d5 bf4 qf3 6...dxe4 fxe4 qh4+ 8...bxf6 nh3 qa5 qc7 qe2 3...e6 jump 7...nxd4 nxe2+ bg5 be7 8...ne5 qxd4+ bh5 g6",
    subCourses: [
      {
        id: "caro-kann-classical",
        courseId: "caro-kann",
        side: "black",
        title: "Caro-Kann – Classical & Tartakower (3. Nc3 / 3. Nd2)",
        subtitle: "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 (20 Variations)",
        category: "Main Line",
        description: "Solid piece development and structural counterplay against 3. Nc3, 3. Nd2, and Alien Gambit sacrifices.",
        previewFEN: "rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq - 0 4",
        lineCount: 20,
        lineIds: ["caro-kann-classical-01","caro-kann-classical-02","caro-kann-classical-03","caro-kann-classical-04","caro-kann-classical-05","caro-kann-classical-06","caro-kann-classical-07","caro-kann-classical-08","caro-kann-classical-09","caro-kann-classical-10","caro-kann-classical-11","caro-kann-classical-12","caro-kann-classical-13","caro-kann-classical-14","caro-kann-classical-15","caro-kann-classical-16","caro-kann-classical-17","caro-kann-classical-18","caro-kann-classical-19","caro-kann-classical-20"],
        _module: "./lines/caro-kann.js",
        _export: "caroKannClassicalLines",
        lines: []
      },
      {
        id: "caro-kann-advance",
        courseId: "caro-kann",
        side: "black",
        title: "Caro-Kann – Advance Variation (3. e5)",
        subtitle: "1. e4 c6 2. d4 d5 3. e5 (62 Variations)",
        category: "Dynamic Counter",
        description: "Strike immediately at White's central pawn chain with ...c5 and active light-squared bishop play.",
        previewFEN: "rnbqkbnr/pp2pppp/8/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        lineCount: 62,
        lineIds: ["caro-kann-advance-01","caro-kann-advance-02","caro-kann-advance-03","caro-kann-advance-04","caro-kann-advance-05","caro-kann-advance-06","caro-kann-advance-07","caro-kann-advance-08","caro-kann-advance-09","caro-kann-advance-10","caro-kann-advance-11","caro-kann-advance-12","caro-kann-advance-13","caro-kann-advance-14","caro-kann-advance-15","caro-kann-advance-16","caro-kann-advance-17","caro-kann-advance-18","caro-kann-advance-19","caro-kann-advance-20","caro-kann-advance-21","caro-kann-advance-22","caro-kann-advance-23","caro-kann-advance-24","caro-kann-advance-25","caro-kann-advance-26","caro-kann-advance-27","caro-kann-advance-28","caro-kann-advance-29","caro-kann-advance-30","caro-kann-advance-31","caro-kann-advance-32","caro-kann-advance-33","caro-kann-advance-34","caro-kann-advance-35","caro-kann-advance-36","caro-kann-advance-37","caro-kann-advance-38","caro-kann-advance-39","caro-kann-advance-40","caro-kann-advance-41","caro-kann-advance-42","caro-kann-advance-43","caro-kann-advance-44","caro-kann-advance-45","caro-kann-advance-46","caro-kann-advance-47","caro-kann-advance-48","caro-kann-advance-49","caro-kann-advance-50","caro-kann-advance-51","caro-kann-advance-52","caro-kann-advance-53","caro-kann-advance-54","caro-kann-advance-55","caro-kann-advance-56","caro-kann-advance-57","caro-kann-advance-58","caro-kann-advance-59","caro-kann-advance-60","caro-kann-advance-61","caro-kann-advance-62"],
        _module: "./lines/caro-kann.js",
        _export: "caroKannAdvanceLines",
        lines: []
      },
      {
        id: "caro-kann-exchange-sidelines",
        courseId: "caro-kann",
        side: "black",
        title: "Caro-Kann – Exchange, Two Knights & Sidelines",
        subtitle: "1. e4 c6 2. d4 d5 3. exd5 cxd5 (45 Variations)",
        category: "Positional & Refutations",
        description: "Master the Exchange, Panov-Botvinnik, Two Knights (2. Nf3), Fantasy (3. f3), and Hillbilly attacks.",
        previewFEN: "rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        lineCount: 45,
        lineIds: ["caro-kann-exchange-sidelines-01","caro-kann-exchange-sidelines-02","caro-kann-exchange-sidelines-03","caro-kann-exchange-sidelines-04","caro-kann-exchange-sidelines-05","caro-kann-exchange-sidelines-06","caro-kann-exchange-sidelines-07","caro-kann-exchange-sidelines-08","caro-kann-exchange-sidelines-09","caro-kann-exchange-sidelines-10","caro-kann-exchange-sidelines-11","caro-kann-exchange-sidelines-12","caro-kann-exchange-sidelines-13","caro-kann-exchange-sidelines-14","caro-kann-exchange-sidelines-15","caro-kann-exchange-sidelines-16","caro-kann-exchange-sidelines-17","caro-kann-exchange-sidelines-18","caro-kann-exchange-sidelines-19","caro-kann-exchange-sidelines-20","caro-kann-exchange-sidelines-21","caro-kann-exchange-sidelines-22","caro-kann-exchange-sidelines-23","caro-kann-exchange-sidelines-24","caro-kann-exchange-sidelines-25","caro-kann-exchange-sidelines-26","caro-kann-exchange-sidelines-27","caro-kann-exchange-sidelines-28","caro-kann-exchange-sidelines-29","caro-kann-exchange-sidelines-30","caro-kann-exchange-sidelines-31","caro-kann-exchange-sidelines-32","caro-kann-exchange-sidelines-33","caro-kann-exchange-sidelines-34","caro-kann-exchange-sidelines-35","caro-kann-exchange-sidelines-36","caro-kann-exchange-sidelines-37","caro-kann-exchange-sidelines-38","caro-kann-exchange-sidelines-39","caro-kann-exchange-sidelines-40","caro-kann-exchange-sidelines-41","caro-kann-exchange-sidelines-42","caro-kann-exchange-sidelines-43","caro-kann-exchange-sidelines-44","caro-kann-exchange-sidelines-45"],
        _module: "./lines/caro-kann.js",
        _export: "caroKannSidelineLines",
        lines: []
      }
    ]
  },
  {
    id: "french-defense",
    title: "French Defense",
    subtitle: "1. e4 e6 2. d4 d5 (95 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Counter-attacking 1... e6 repertoire built to undermine White's center across Advance, Classical, Winawer, Tarrasch, and Exchange structures.",
    previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 95,
    searchIndex: "french defense 1. e4 e6 2. d4 d5 95 repertoire lines black defenses counter-attacking 1... e6 repertoire built to undermine white's center across advance classical winawer tarrasch and exchange structures. french defense 2. d4 system 1. e4 e6 2. d4 d5 76 variations main line complete repertoire coverage after 2. d4 building active piece play and precise tactical follow-ups. mate trap castle defense pin sacrifice gambit attack counterattack blunder fork discovered checkmate french defense sidelines deviations 1. e4 e6 2. nf3 d5 19 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the french defense. 6...nh6 bxh6 gxh6 7...cxd4 cxd4 nf5 dxc3 6...bd7 o-o nb4 bd6 bd3 4...nfd7 c5 nxd4 nc6 bb5 3...exd5 nc3 bb4 6...nxe5 nxe5 bxb5 6...nc6 ne2 5...h6 exf6 hxg5 ne7 5...bd7 bxc6 7...be7 be2 4...nc6 4...qh4+ g3 qxe4+ 4...nf6 bf3 5...bg4 bxf3 ngf3 5...qb6 a3 c4 3...nf6 nxe4 f4 6...g5 bg3 ne4 c3 exf3 4...bb4 exd5 qxd5 7...ne4 nxd2 kd2 qxe4 bg5 qd2 3...dxe4 dxe5 gxh4 6...bxc3 bxc3 qg4 g6 be3 5...nd5 bf2 e3 bxd4 nxe3 fxe4 3...c5 advanced 6...qb6 nf6 bf4 e5 9...d4 15...qxh3+ nh2 ng4 be7 7...dxc4 8...c5 na3 bxc4 bg4 bc4 qd6 7...e5 bg2 qa5+ 13...ne5 bh4 nxf3+ bxf6 gxf6 14...qg3+ kf1 qxf2# mating kg1 bxf2+ kh1 qxh3+ 4...bd6 6...o-o cxd5 nbd7 2...d5 5...nf6 nd7 2...d6 exd6 bxd6 qe2",
    subCourses: [
      {
        id: "french-defense-2-d4",
        courseId: "french-defense",
        side: "black",
        title: "French Defense – 2. d4 System",
        subtitle: "1. e4 e6 2. d4 d5 (76 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2. d4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq - 0 2",
        lineCount: 76,
        lineIds: ["french-defense-2-d4-01","french-defense-2-d4-02","french-defense-2-d4-03","french-defense-2-d4-04","french-defense-2-d4-05","french-defense-2-d4-06","french-defense-2-d4-07","french-defense-2-d4-08","french-defense-2-d4-09","french-defense-2-d4-10","french-defense-2-d4-11","french-defense-2-d4-12","french-defense-2-d4-13","french-defense-2-d4-14","french-defense-2-d4-15","french-defense-2-d4-16","french-defense-2-d4-17","french-defense-2-d4-18","french-defense-2-d4-19","french-defense-2-d4-20","french-defense-2-d4-21","french-defense-2-d4-22","french-defense-2-d4-23","french-defense-2-d4-24","french-defense-2-d4-25","french-defense-2-d4-26","french-defense-2-d4-27","french-defense-2-d4-28","french-defense-2-d4-29","french-defense-2-d4-30","french-defense-2-d4-31","french-defense-2-d4-32","french-defense-2-d4-33","french-defense-2-d4-34","french-defense-2-d4-35","french-defense-2-d4-36","french-defense-2-d4-37","french-defense-2-d4-38","french-defense-2-d4-39","french-defense-2-d4-40","french-defense-2-d4-41","french-defense-2-d4-42","french-defense-2-d4-43","french-defense-2-d4-44","french-defense-2-d4-45","french-defense-2-d4-46","french-defense-2-d4-47","french-defense-2-d4-48","french-defense-2-d4-49","french-defense-2-d4-50","french-defense-2-d4-51","french-defense-2-d4-52","french-defense-2-d4-53","french-defense-2-d4-54","french-defense-2-d4-55","french-defense-2-d4-56","french-defense-2-d4-57","french-defense-2-d4-58","french-defense-2-d4-59","french-defense-2-d4-60","french-defense-2-d4-61","french-defense-2-d4-62","french-defense-2-d4-63","french-defense-2-d4-64","french-defense-2-d4-65","french-defense-2-d4-66","french-defense-2-d4-67","french-defense-2-d4-68","french-defense-2-d4-69","french-defense-2-d4-70","french-defense-2-d4-71","french-defense-2-d4-72","french-defense-2-d4-73","french-defense-2-d4-74","french-defense-2-d4-75","french-defense-2-d4-76"],
        _module: "./lines/french-defense.js",
        _export: "frenchDefenseSub1Lines",
        lines: []
      },
      {
        id: "french-defense-sidelines",
        courseId: "french-defense",
        side: "black",
        title: "French Defense – Sidelines & Deviations",
        subtitle: "1. e4 e6 2. Nf3 d5 (19 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the French Defense.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
        lineCount: 19,
        lineIds: ["french-defense-sidelines-01","french-defense-sidelines-02","french-defense-sidelines-03","french-defense-sidelines-04","french-defense-sidelines-05","french-defense-sidelines-06","french-defense-sidelines-07","french-defense-sidelines-08","french-defense-sidelines-09","french-defense-sidelines-10","french-defense-sidelines-11","french-defense-sidelines-12","french-defense-sidelines-13","french-defense-sidelines-14","french-defense-sidelines-15","french-defense-sidelines-16","french-defense-sidelines-17","french-defense-sidelines-18","french-defense-sidelines-19"],
        _module: "./lines/french-defense.js",
        _export: "frenchDefenseSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "kings-indian-defense",
    title: "King's Indian Defense",
    subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 (105 Repertoire Lines)",
    category: "Indian Defenses",
    side: "black",
    description: "Ambitious hypermodern counter-attack against 1. d4 built around the g7 fianchetto, ...e5 central strikes, and kingside ...f5 storms.",
    previewFEN: "rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
    lineCount: 105,
    searchIndex: "king's indian defense 1. d4 nf6 2. c4 g6 3. nc3 bg7 105 repertoire lines indian defenses ambitious hypermodern counter-attack against 1. d4 built around the g7 fianchetto ...e5 central strikes and kingside ...f5 storms. king's indian defense 2. c4 system 1. d4 nf6 2. c4 87 variations main line complete repertoire coverage after 2. c4 building active piece play and precise tactical follow-ups. pin castle sacrifice attack benoni fianchetto king's indian defense sidelines deviations 1. d4 nf6 2. bf4 g6 18 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the king's indian defense. 6...e5 dxe5 5...o-o be3 nc6 7...qa5 nc1 cxd4 6...c5 d5 e6 b5 10...nd7 nxe7+ nxe7 13...bd7 kh1 bf6 10...e6 o-o bxc3 3...bg7 bg5 h6 8...exd5 cxd5 bg4 2...g6 g3 a5 8...be6 7...bf5 re1 ne4 9...exd5 re8 12...bg6 be2 nf4 9...nd7 nd3 5...bg7 8...na6 nge2 nd7 7...a5 8...f6 bh4 g5 exd5 8...a5 bd3 nc5 qd2 14...qe7 kf2 9...nc6 b6 nh5 9...nh5 7...nc6 kh7 qb3 qb6 8...ne7 ne8 bc1 b3 10...nf4 bc4 bxe7 rd1 rxd1+ 7...nh5 qe2 be5 nd2 7...c5 dxc5 qa5 8...h6 bxh6 nxe4 12...g5 bf5 b4 bxf4 exf4 11...nf6 bf3 c6 10...nh6 h3 nxg3 ba3 nf3 ne1 f3 ng4 bg3 na6 15...qh4+ bf2 qxe4+ kd1 5...g6 5...nc5 qc2 nxd3+ 4...g6 3...nbd7 2...d6 e3 e4 2...d5 bxf6 exf6 3...g6 bg2",
    subCourses: [
      {
        id: "kings-indian-defense-2-c4",
        courseId: "kings-indian-defense",
        side: "black",
        title: "King's Indian Defense – 2. c4 System",
        subtitle: "1. d4 Nf6 2. c4 (87 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2. c4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
        lineCount: 87,
        lineIds: ["kings-indian-defense-2-c4-01","kings-indian-defense-2-c4-02","kings-indian-defense-2-c4-03","kings-indian-defense-2-c4-04","kings-indian-defense-2-c4-05","kings-indian-defense-2-c4-06","kings-indian-defense-2-c4-07","kings-indian-defense-2-c4-08","kings-indian-defense-2-c4-09","kings-indian-defense-2-c4-10","kings-indian-defense-2-c4-11","kings-indian-defense-2-c4-12","kings-indian-defense-2-c4-13","kings-indian-defense-2-c4-14","kings-indian-defense-2-c4-15","kings-indian-defense-2-c4-16","kings-indian-defense-2-c4-17","kings-indian-defense-2-c4-18","kings-indian-defense-2-c4-19","kings-indian-defense-2-c4-20","kings-indian-defense-2-c4-21","kings-indian-defense-2-c4-22","kings-indian-defense-2-c4-23","kings-indian-defense-2-c4-24","kings-indian-defense-2-c4-25","kings-indian-defense-2-c4-26","kings-indian-defense-2-c4-27","kings-indian-defense-2-c4-28","kings-indian-defense-2-c4-29","kings-indian-defense-2-c4-30","kings-indian-defense-2-c4-31","kings-indian-defense-2-c4-32","kings-indian-defense-2-c4-33","kings-indian-defense-2-c4-34","kings-indian-defense-2-c4-35","kings-indian-defense-2-c4-36","kings-indian-defense-2-c4-37","kings-indian-defense-2-c4-38","kings-indian-defense-2-c4-39","kings-indian-defense-2-c4-40","kings-indian-defense-2-c4-41","kings-indian-defense-2-c4-42","kings-indian-defense-2-c4-43","kings-indian-defense-2-c4-44","kings-indian-defense-2-c4-45","kings-indian-defense-2-c4-46","kings-indian-defense-2-c4-47","kings-indian-defense-2-c4-48","kings-indian-defense-2-c4-49","kings-indian-defense-2-c4-50","kings-indian-defense-2-c4-51","kings-indian-defense-2-c4-52","kings-indian-defense-2-c4-53","kings-indian-defense-2-c4-54","kings-indian-defense-2-c4-55","kings-indian-defense-2-c4-56","kings-indian-defense-2-c4-57","kings-indian-defense-2-c4-58","kings-indian-defense-2-c4-59","kings-indian-defense-2-c4-60","kings-indian-defense-2-c4-61","kings-indian-defense-2-c4-62","kings-indian-defense-2-c4-63","kings-indian-defense-2-c4-64","kings-indian-defense-2-c4-65","kings-indian-defense-2-c4-66","kings-indian-defense-2-c4-67","kings-indian-defense-2-c4-68","kings-indian-defense-2-c4-69","kings-indian-defense-2-c4-70","kings-indian-defense-2-c4-71","kings-indian-defense-2-c4-72","kings-indian-defense-2-c4-73","kings-indian-defense-2-c4-74","kings-indian-defense-2-c4-75","kings-indian-defense-2-c4-76","kings-indian-defense-2-c4-77","kings-indian-defense-2-c4-78","kings-indian-defense-2-c4-79","kings-indian-defense-2-c4-80","kings-indian-defense-2-c4-81","kings-indian-defense-2-c4-82","kings-indian-defense-2-c4-83","kings-indian-defense-2-c4-84","kings-indian-defense-2-c4-85","kings-indian-defense-2-c4-86","kings-indian-defense-2-c4-87"],
        _module: "./lines/kings-indian-defense.js",
        _export: "kingsIndianDefenseSub1Lines",
        lines: []
      },
      {
        id: "kings-indian-defense-sidelines",
        courseId: "kings-indian-defense",
        side: "black",
        title: "King's Indian Defense – Sidelines & Deviations",
        subtitle: "1. d4 Nf6 2. Bf4 g6 (18 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the King's Indian Defense.",
        previewFEN: "rnbqkb1r/pppppp1p/5np1/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
        lineCount: 18,
        lineIds: ["kings-indian-defense-sidelines-01","kings-indian-defense-sidelines-02","kings-indian-defense-sidelines-03","kings-indian-defense-sidelines-04","kings-indian-defense-sidelines-05","kings-indian-defense-sidelines-06","kings-indian-defense-sidelines-07","kings-indian-defense-sidelines-08","kings-indian-defense-sidelines-09","kings-indian-defense-sidelines-10","kings-indian-defense-sidelines-11","kings-indian-defense-sidelines-12","kings-indian-defense-sidelines-13","kings-indian-defense-sidelines-14","kings-indian-defense-sidelines-15","kings-indian-defense-sidelines-16","kings-indian-defense-sidelines-17","kings-indian-defense-sidelines-18"],
        _module: "./lines/kings-indian-defense.js",
        _export: "kingsIndianDefenseSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "scandinavian-defense",
    title: "Scandinavian Defense",
    subtitle: "1. e4 d5 2. exd5 Qxd5 (89 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Challenge White's e4 pawn on move one with 1... d5, mastering Mieses-Kotrč 3... Qa5 and active piece development.",
    previewFEN: "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 89,
    searchIndex: "scandinavian defense 1. e4 d5 2. exd5 qxd5 89 repertoire lines black defenses challenge white's e4 pawn on move one with 1... d5 mastering mieses-kotr 3... qa5 and active piece development. scandinavian defense 2. exd5 system 1. e4 d5 2. exd5 qxd5 75 variations main line complete repertoire coverage after 2. exd5 building active piece play and precise tactical follow-ups. pin attack defense castle gambit kan scandinavian defense sidelines deviations 1. e4 d5 2. e5 bf5 14 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the scandinavian defense. 6...nbd7 nc4 qc7 bf4 nd5 f4 g6 6...bg4 o-o e6 h3 bxf3 7...e6 5...bg4 f3 4...nc6 nc3 qd7 4...nf6 bc4 nc6 3...e5 qxd4 5...nf6 bg4 d3 4...qe6+ be2 3...qd6 5...c6 ba4 5...qd8 d4 a6 3...qe4+ qe2 qxe2+ nbd7 3...nf6 nxd5 8...e6 be7 o-o-o dxe5 qxd1+ 6...bf5 qd8 nf6 7...bg4 bg3 4...exd4 nxd4 bb4+ 7...bxf3 qxf3 3...nc6 qd6 5...a6 nf3 b5 be3 bd3 bxd3 qxg2 bh5 bg2 h6 6...h6 bxf6 qxf6 5...qe6+ nb5 qb6 ne2 qxc4 bxe2 6...b5 bb3 bb7 3...bg4 qe4+ re1 nge2 bf3 bxf7+ kxf7 qd2 gxf3 a4 safe solid rock good caro kann 5...c5 qb5+ 4...c5 c3 2...bf5 bb5+ nd7 c5 c6 f6 ng3 be6 2...dxe4 ng5 ne5 qd4",
    subCourses: [
      {
        id: "scandinavian-defense-2-exd5",
        courseId: "scandinavian-defense",
        side: "black",
        title: "Scandinavian Defense – 2. exd5 System",
        subtitle: "1. e4 d5 2. exd5 Qxd5 (75 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2. exd5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2",
        lineCount: 75,
        lineIds: ["scandinavian-defense-2-exd5-01","scandinavian-defense-2-exd5-02","scandinavian-defense-2-exd5-03","scandinavian-defense-2-exd5-04","scandinavian-defense-2-exd5-05","scandinavian-defense-2-exd5-06","scandinavian-defense-2-exd5-07","scandinavian-defense-2-exd5-08","scandinavian-defense-2-exd5-09","scandinavian-defense-2-exd5-10","scandinavian-defense-2-exd5-11","scandinavian-defense-2-exd5-12","scandinavian-defense-2-exd5-13","scandinavian-defense-2-exd5-14","scandinavian-defense-2-exd5-15","scandinavian-defense-2-exd5-16","scandinavian-defense-2-exd5-17","scandinavian-defense-2-exd5-18","scandinavian-defense-2-exd5-19","scandinavian-defense-2-exd5-20","scandinavian-defense-2-exd5-21","scandinavian-defense-2-exd5-22","scandinavian-defense-2-exd5-23","scandinavian-defense-2-exd5-24","scandinavian-defense-2-exd5-25","scandinavian-defense-2-exd5-26","scandinavian-defense-2-exd5-27","scandinavian-defense-2-exd5-28","scandinavian-defense-2-exd5-29","scandinavian-defense-2-exd5-30","scandinavian-defense-2-exd5-31","scandinavian-defense-2-exd5-32","scandinavian-defense-2-exd5-33","scandinavian-defense-2-exd5-34","scandinavian-defense-2-exd5-35","scandinavian-defense-2-exd5-36","scandinavian-defense-2-exd5-37","scandinavian-defense-2-exd5-38","scandinavian-defense-2-exd5-39","scandinavian-defense-2-exd5-40","scandinavian-defense-2-exd5-41","scandinavian-defense-2-exd5-42","scandinavian-defense-2-exd5-43","scandinavian-defense-2-exd5-44","scandinavian-defense-2-exd5-45","scandinavian-defense-2-exd5-46","scandinavian-defense-2-exd5-47","scandinavian-defense-2-exd5-48","scandinavian-defense-2-exd5-49","scandinavian-defense-2-exd5-50","scandinavian-defense-2-exd5-51","scandinavian-defense-2-exd5-52","scandinavian-defense-2-exd5-53","scandinavian-defense-2-exd5-54","scandinavian-defense-2-exd5-55","scandinavian-defense-2-exd5-56","scandinavian-defense-2-exd5-57","scandinavian-defense-2-exd5-58","scandinavian-defense-2-exd5-59","scandinavian-defense-2-exd5-60","scandinavian-defense-2-exd5-61","scandinavian-defense-2-exd5-62","scandinavian-defense-2-exd5-63","scandinavian-defense-2-exd5-64","scandinavian-defense-2-exd5-65","scandinavian-defense-2-exd5-66","scandinavian-defense-2-exd5-67","scandinavian-defense-2-exd5-68","scandinavian-defense-2-exd5-69","scandinavian-defense-2-exd5-70","scandinavian-defense-2-exd5-71","scandinavian-defense-2-exd5-72","scandinavian-defense-2-exd5-73","scandinavian-defense-2-exd5-74","scandinavian-defense-2-exd5-75"],
        _module: "./lines/scandinavian-defense.js",
        _export: "scandinavianDefenseSub1Lines",
        lines: []
      },
      {
        id: "scandinavian-defense-sidelines",
        courseId: "scandinavian-defense",
        side: "black",
        title: "Scandinavian Defense – Sidelines & Deviations",
        subtitle: "1. e4 d5 2. e5 Bf5 (14 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Scandinavian Defense.",
        previewFEN: "rn1qkbnr/ppp1pppp/8/3pPb2/8/8/PPPP1PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 14,
        lineIds: ["scandinavian-defense-sidelines-01","scandinavian-defense-sidelines-02","scandinavian-defense-sidelines-03","scandinavian-defense-sidelines-04","scandinavian-defense-sidelines-05","scandinavian-defense-sidelines-06","scandinavian-defense-sidelines-07","scandinavian-defense-sidelines-08","scandinavian-defense-sidelines-09","scandinavian-defense-sidelines-10","scandinavian-defense-sidelines-11","scandinavian-defense-sidelines-12","scandinavian-defense-sidelines-13","scandinavian-defense-sidelines-14"],
        _module: "./lines/scandinavian-defense.js",
        _export: "scandinavianDefenseSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "petroff-defense",
    title: "Petroff Defense",
    subtitle: "1. e4 e5 2. Nf3 Nf6 (73 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "The most rock-solid counter-punch against 1. e4 e5 2. Nf3, attacking e4 immediately with 2... Nf6.",
    previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    lineCount: 73,
    searchIndex: "petroff defense 1. e4 e5 2. nf3 nf6 73 repertoire lines black defenses the most rock-solid counter-punch against 1. e4 e5 2. nf3 attacking e4 immediately with 2... nf6. petroff defense 3. nxe5 system 1. e4 e5 2. nf3 nf6 3. nxe5 d6 46 variations main line complete repertoire coverage after 3. nxe5 building active piece play and precise tactical follow-ups. mate pin castle attack defense petroff defense 3. bc4 system 1. e4 e5 2. nf3 nf6 3. bc4 nxe4 11 variations complete repertoire coverage after 3. bc4 building active piece play and precise tactical follow-ups. fork petroff defense sidelines deviations 1. e4 e5 2. nf3 nf6 3. d4 16 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the petroff defense. 8...c6 nc3 nxc3 c5 bc7 cxd5 9...c6 7...bxe7 be2 o-o 6...nf6 bg5 qxe2+ 4...kxf7 bc4+ d5 5...nf6 be7 4...nxe4 9...nf6 bd3 re8 5...qe7 d3 8...h6 bh4 g5 bxf6 6...be7 5...c5 5...d5 bb4+ 5...nxc3 bxc3 8...nc5 bxc5 dxc5 7...o-o nd7 8...re8 nbd2 bf5 9...nc5 h4 bg4 ne3 nf4 8...nd7 qd2 nxd3+ h3 qc2 na6 kb1 5...qg5 qxe5 4...d5 qf3 be6 7...nd4 qe3 ncxb3 3...nxe4 qxg2 bxf7+ kxf7 5...f6 qh5 g6 nh4 qe7 exd6 bxd6 qe2 5...nd7 nxd7 bxd7 dxe5 nxd2 nxf7 3...nc6 4...h6 qxf6 g3 2...nf6 nc6 c3",
    subCourses: [
      {
        id: "petroff-defense-3-nxe5",
        courseId: "petroff-defense",
        side: "black",
        title: "Petroff Defense – 3. Nxe5 System",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 (46 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. Nxe5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 3",
        lineCount: 46,
        lineIds: ["petroff-defense-3-nxe5-01","petroff-defense-3-nxe5-02","petroff-defense-3-nxe5-03","petroff-defense-3-nxe5-04","petroff-defense-3-nxe5-05","petroff-defense-3-nxe5-06","petroff-defense-3-nxe5-07","petroff-defense-3-nxe5-08","petroff-defense-3-nxe5-09","petroff-defense-3-nxe5-10","petroff-defense-3-nxe5-11","petroff-defense-3-nxe5-12","petroff-defense-3-nxe5-13","petroff-defense-3-nxe5-14","petroff-defense-3-nxe5-15","petroff-defense-3-nxe5-16","petroff-defense-3-nxe5-17","petroff-defense-3-nxe5-18","petroff-defense-3-nxe5-19","petroff-defense-3-nxe5-20","petroff-defense-3-nxe5-21","petroff-defense-3-nxe5-22","petroff-defense-3-nxe5-23","petroff-defense-3-nxe5-24","petroff-defense-3-nxe5-25","petroff-defense-3-nxe5-26","petroff-defense-3-nxe5-27","petroff-defense-3-nxe5-28","petroff-defense-3-nxe5-29","petroff-defense-3-nxe5-30","petroff-defense-3-nxe5-31","petroff-defense-3-nxe5-32","petroff-defense-3-nxe5-33","petroff-defense-3-nxe5-34","petroff-defense-3-nxe5-35","petroff-defense-3-nxe5-36","petroff-defense-3-nxe5-37","petroff-defense-3-nxe5-38","petroff-defense-3-nxe5-39","petroff-defense-3-nxe5-40","petroff-defense-3-nxe5-41","petroff-defense-3-nxe5-42","petroff-defense-3-nxe5-43","petroff-defense-3-nxe5-44","petroff-defense-3-nxe5-45","petroff-defense-3-nxe5-46"],
        _module: "./lines/petroff-defense.js",
        _export: "petroffDefenseSub1Lines",
        lines: []
      },
      {
        id: "petroff-defense-3-bc4",
        courseId: "petroff-defense",
        side: "black",
        title: "Petroff Defense – 3. Bc4 System",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Bc4 Nxe4 (11 Variations)",
        category: "Black Defenses",
        description: "Complete repertoire coverage after 3. Bc4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
        lineCount: 11,
        lineIds: ["petroff-defense-3-bc4-01","petroff-defense-3-bc4-02","petroff-defense-3-bc4-03","petroff-defense-3-bc4-04","petroff-defense-3-bc4-05","petroff-defense-3-bc4-06","petroff-defense-3-bc4-07","petroff-defense-3-bc4-08","petroff-defense-3-bc4-09","petroff-defense-3-bc4-10","petroff-defense-3-bc4-11"],
        _module: "./lines/petroff-defense.js",
        _export: "petroffDefenseSub2Lines",
        lines: []
      },
      {
        id: "petroff-defense-sidelines",
        courseId: "petroff-defense",
        side: "black",
        title: "Petroff Defense – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. d4 (16 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Petroff Defense.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3",
        lineCount: 16,
        lineIds: ["petroff-defense-sidelines-01","petroff-defense-sidelines-02","petroff-defense-sidelines-03","petroff-defense-sidelines-04","petroff-defense-sidelines-05","petroff-defense-sidelines-06","petroff-defense-sidelines-07","petroff-defense-sidelines-08","petroff-defense-sidelines-09","petroff-defense-sidelines-10","petroff-defense-sidelines-11","petroff-defense-sidelines-12","petroff-defense-sidelines-13","petroff-defense-sidelines-14","petroff-defense-sidelines-15","petroff-defense-sidelines-16"],
        _module: "./lines/petroff-defense.js",
        _export: "petroffDefenseSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "traxler-counterattack",
    title: "Traxler Counterattack",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 (116 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "Counter the Fried Liver with 4... Bc5!?, ignoring f7 to unleash devastating ...Bxf2+ sacrifices and king hunts.",
    previewFEN: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 6 5",
    lineCount: 116,
    searchIndex: "traxler counterattack 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 bc5 116 repertoire lines black gambits counter the fried liver with 4... bc5 ignoring f7 to unleash devastating ...bxf2+ sacrifices and king hunts. traxler counterattack 6. kxf2 system 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 bc5 5. nxf7 bxf2+ 6. kxf2 69 variations main line complete repertoire coverage after 6. kxf2 building active piece play and precise tactical follow-ups. checkmate mate fork attack defense counterattack fried liver traxler giuoco piano two knights pin discovered castle traxler counterattack 6. kf1 system 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 bc5 5. nxf7 bxf2+ 6. kf1 30 variations complete repertoire coverage after 6. kf1 building active piece play and precise tactical follow-ups. traxler counterattack sidelines deviations 1. e4 e5 2. nf3 nc6 3. bc4 nf6 4. ng5 bc5 17 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the traxler counterattack. 8...qf4+ kd3 nb4+ mating ke2 qf2+ 11...e4+ kg2 qxc4 12...ne5+ rxe5 kf4 9...ne4+ 8...rf8 d3 qe1+ 9...qxh1+ nd4+ 10...qf5+ kg1 nf3+ 9...nd4 qg3 nf5+ 13...nxc2 bxc2 bg4 11...nb5+ bxb5 qd4# 10...o-o d5 8...d5+ bxd5 qf4+ 7...qh4+ 10...d5 g3 nxg3 12...qf5+ qxg5# 7...qh4 nxh8 qf2# 13...bh3+ nd4# nd6 qe2 nd4 9...qd4+ qxc4+ 9...nxg3 ne4+ 12...be6+ kc5 b6+ 8...nd4 qe3 nxc2 7...nd4+ nf2+ 10...rf8 rg1 11...qf4+ qg5+ 14...d5 qxd5 be6 10...qxc4+ qxf7 bf1 o-o qe7 12...a5+ kxb5 c6+ 8...qf6+ qe1 ng3+ hxg3 qxh1+ 13...nd3+ kd1 qe1# 11...d5+ bf5# 10...d6+ g4 h5 13...d6+ bd7# ke1 qg3+ 9...nb4+ ke4 qf4# nc3 qe4+ 11...nxc2+ kf3 bg4# ngf5+ h3 rf8 15...qe4+ be2 13...rxf7 rxh7 bf5+ kh4 qh3# qb6# kd5 c6# qg4 bxg4+ bd3 ng4# bg2 qxg2+ qc2+ qc4# bxf7+ kxf7 10...nd7 cxd4 bxd4 7...d5 18...bd1+ qxg4# 12...qf6+ qf5 9...qxd6 bf7+ ke7 14...nc5 nxa4 22...qd1+ ke3 ng4+ ne2+ 10...qd7 bxd1 12...o-o-o exd4+ 12...ng4+ qb6 15...qf4+ qxd4+ 13...qh4+ qf6+ qxa7 nc2+ 10...bg4 nf7 kg3 20...qxg2 bxd2 nc2# 16...qe4+ bg4+ 16...nf3+ gxf3 qg3# kh3 qg4# 17...bxc4 20...nf2+ kd2 19...qg3+ kxd2 qxd3+ 21...qf3+ qxd3# kc3 qxe2 re2 bxd3 qxg3+ 8...d5 exd5 8...qh4 qf1 qf3 nxf3 bh4 6...qe8 d6 6...rf8 h6 6...h6 re8 rxf7 5...ke7 bd5 5...o-o",
    subCourses: [
      {
        id: "traxler-counterattack-6-kxf2",
        courseId: "traxler-counterattack",
        side: "black",
        title: "Traxler Counterattack – 6. Kxf2 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 5. Nxf7 Bxf2+ 6. Kxf2 (69 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 6. Kxf2, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqk2r/pppp1Npp/2n2n2/4p3/2B1P3/8/PPPP1KPP/RNBQ3R b kq - 0 6",
        lineCount: 69,
        lineIds: ["traxler-counterattack-6-kxf2-01","traxler-counterattack-6-kxf2-02","traxler-counterattack-6-kxf2-03","traxler-counterattack-6-kxf2-04","traxler-counterattack-6-kxf2-05","traxler-counterattack-6-kxf2-06","traxler-counterattack-6-kxf2-07","traxler-counterattack-6-kxf2-08","traxler-counterattack-6-kxf2-09","traxler-counterattack-6-kxf2-10","traxler-counterattack-6-kxf2-11","traxler-counterattack-6-kxf2-12","traxler-counterattack-6-kxf2-13","traxler-counterattack-6-kxf2-14","traxler-counterattack-6-kxf2-15","traxler-counterattack-6-kxf2-16","traxler-counterattack-6-kxf2-17","traxler-counterattack-6-kxf2-18","traxler-counterattack-6-kxf2-19","traxler-counterattack-6-kxf2-20","traxler-counterattack-6-kxf2-21","traxler-counterattack-6-kxf2-22","traxler-counterattack-6-kxf2-23","traxler-counterattack-6-kxf2-24","traxler-counterattack-6-kxf2-25","traxler-counterattack-6-kxf2-26","traxler-counterattack-6-kxf2-27","traxler-counterattack-6-kxf2-28","traxler-counterattack-6-kxf2-29","traxler-counterattack-6-kxf2-30","traxler-counterattack-6-kxf2-31","traxler-counterattack-6-kxf2-32","traxler-counterattack-6-kxf2-33","traxler-counterattack-6-kxf2-34","traxler-counterattack-6-kxf2-35","traxler-counterattack-6-kxf2-36","traxler-counterattack-6-kxf2-37","traxler-counterattack-6-kxf2-38","traxler-counterattack-6-kxf2-39","traxler-counterattack-6-kxf2-40","traxler-counterattack-6-kxf2-41","traxler-counterattack-6-kxf2-42","traxler-counterattack-6-kxf2-43","traxler-counterattack-6-kxf2-44","traxler-counterattack-6-kxf2-45","traxler-counterattack-6-kxf2-46","traxler-counterattack-6-kxf2-47","traxler-counterattack-6-kxf2-48","traxler-counterattack-6-kxf2-49","traxler-counterattack-6-kxf2-50","traxler-counterattack-6-kxf2-51","traxler-counterattack-6-kxf2-52","traxler-counterattack-6-kxf2-53","traxler-counterattack-6-kxf2-54","traxler-counterattack-6-kxf2-55","traxler-counterattack-6-kxf2-56","traxler-counterattack-6-kxf2-57","traxler-counterattack-6-kxf2-58","traxler-counterattack-6-kxf2-59","traxler-counterattack-6-kxf2-60","traxler-counterattack-6-kxf2-61","traxler-counterattack-6-kxf2-62","traxler-counterattack-6-kxf2-63","traxler-counterattack-6-kxf2-64","traxler-counterattack-6-kxf2-65","traxler-counterattack-6-kxf2-66","traxler-counterattack-6-kxf2-67","traxler-counterattack-6-kxf2-68","traxler-counterattack-6-kxf2-69"],
        _module: "./lines/traxler-counterattack.js",
        _export: "traxlerCounterattackSub1Lines",
        lines: []
      },
      {
        id: "traxler-counterattack-6-kf1",
        courseId: "traxler-counterattack",
        side: "black",
        title: "Traxler Counterattack – 6. Kf1 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 5. Nxf7 Bxf2+ 6. Kf1 (30 Variations)",
        category: "Black Gambits",
        description: "Complete repertoire coverage after 6. Kf1, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqk2r/pppp1Npp/2n2n2/4p3/2B1P3/8/PPPP1bPP/RNBQ1K1R b kq - 1 6",
        lineCount: 30,
        lineIds: ["traxler-counterattack-6-kf1-01","traxler-counterattack-6-kf1-02","traxler-counterattack-6-kf1-03","traxler-counterattack-6-kf1-04","traxler-counterattack-6-kf1-05","traxler-counterattack-6-kf1-06","traxler-counterattack-6-kf1-07","traxler-counterattack-6-kf1-08","traxler-counterattack-6-kf1-09","traxler-counterattack-6-kf1-10","traxler-counterattack-6-kf1-11","traxler-counterattack-6-kf1-12","traxler-counterattack-6-kf1-13","traxler-counterattack-6-kf1-14","traxler-counterattack-6-kf1-15","traxler-counterattack-6-kf1-16","traxler-counterattack-6-kf1-17","traxler-counterattack-6-kf1-18","traxler-counterattack-6-kf1-19","traxler-counterattack-6-kf1-20","traxler-counterattack-6-kf1-21","traxler-counterattack-6-kf1-22","traxler-counterattack-6-kf1-23","traxler-counterattack-6-kf1-24","traxler-counterattack-6-kf1-25","traxler-counterattack-6-kf1-26","traxler-counterattack-6-kf1-27","traxler-counterattack-6-kf1-28","traxler-counterattack-6-kf1-29","traxler-counterattack-6-kf1-30"],
        _module: "./lines/traxler-counterattack.js",
        _export: "traxlerCounterattackSub2Lines",
        lines: []
      },
      {
        id: "traxler-counterattack-sidelines",
        courseId: "traxler-counterattack",
        side: "black",
        title: "Traxler Counterattack – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 (17 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Traxler Counterattack.",
        previewFEN: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 6 5",
        lineCount: 17,
        lineIds: ["traxler-counterattack-sidelines-01","traxler-counterattack-sidelines-02","traxler-counterattack-sidelines-03","traxler-counterattack-sidelines-04","traxler-counterattack-sidelines-05","traxler-counterattack-sidelines-06","traxler-counterattack-sidelines-07","traxler-counterattack-sidelines-08","traxler-counterattack-sidelines-09","traxler-counterattack-sidelines-10","traxler-counterattack-sidelines-11","traxler-counterattack-sidelines-12","traxler-counterattack-sidelines-13","traxler-counterattack-sidelines-14","traxler-counterattack-sidelines-15","traxler-counterattack-sidelines-16","traxler-counterattack-sidelines-17"],
        _module: "./lines/traxler-counterattack.js",
        _export: "traxlerCounterattackSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "black-e4-e5",
    title: "1. e4 e5 Repertoire",
    subtitle: "1. e4 e5 2. Nf3 Nc6 (79 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Complete classical 1... e5 Black defense meeting the Italian, Ruy Lopez, Scotch, Vienna, and King's Gambit with active counterplay.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    lineCount: 79,
    searchIndex: "1. e4 e5 repertoire 1. e4 e5 2. nf3 nc6 79 repertoire lines black defenses complete classical 1... e5 black defense meeting the italian ruy lopez scotch vienna and king's gambit with active counterplay. 1. e4 e5 repertoire 2. nf3 system 1. e4 e5 2. nf3 nc6 56 variations main line complete repertoire coverage after 2. nf3 building active piece play and precise tactical follow-ups. pin castle attack defense two knights checkmate mate fried liver fork gambit trap 1. e4 e5 repertoire sidelines deviations 1. e4 e5 2. bc4 nf6 23 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the 1. e4 e5 repertoire. vienna scotch 4.0 closed 6...nc5 bxc6 dxc6 9...ba6 b3 o-o-o 3...nf6 nxe4 4...dxc6 nxe5 qd4 9...o-o bg5 3...d5 qa4 7...qf6 nbd2 g5 5...o-o d4 nxd4 d3 bc5 o-o 4...nf6 nc3 be7 5...b5 bb3 nd4 4...exd4 ne4 5...bxc6 bd3 d5 7...b5 10...nd4 exd4 8...qd7 6...be7 dxe5 nc5 h6 be3 bxf3 8...nb6 a5 12...bd6 bf4 be6 7...bb7 rxe4+ 7...nd5 h4 qe6 qe4 qf3 qd7 h3 nb6 10...bxa4 qe2 qe8 ller enterprising but bad slow fast queenside 3...bc5 unambitious symmetrical re1 4...bc5 nxc6 qf6 exd5 qxd5 b4 bxb4 bb5 bb4 3...exd4 b5 bd6 9...na5 6...d5 7...dxe4 dxe4 qxd1+ exd3 5...cxd5 bb5+ bd7 2...nf6 c3 dxc3 7...re8 d6 qf4 bxc3 3...qe7 qxd4 be2 g6 bf3 g3 3...nc6 f4 qh5",
    subCourses: [
      {
        id: "black-e4-e5-2-nf3",
        courseId: "black-e4-e5",
        side: "black",
        title: "1. e4 e5 Repertoire – 2. Nf3 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 (56 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2. Nf3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
        lineCount: 56,
        lineIds: ["black-e4-e5-2-nf3-01","black-e4-e5-2-nf3-02","black-e4-e5-2-nf3-03","black-e4-e5-2-nf3-04","black-e4-e5-2-nf3-05","black-e4-e5-2-nf3-06","black-e4-e5-2-nf3-07","black-e4-e5-2-nf3-08","black-e4-e5-2-nf3-09","black-e4-e5-2-nf3-10","black-e4-e5-2-nf3-11","black-e4-e5-2-nf3-12","black-e4-e5-2-nf3-13","black-e4-e5-2-nf3-14","black-e4-e5-2-nf3-15","black-e4-e5-2-nf3-16","black-e4-e5-2-nf3-17","black-e4-e5-2-nf3-18","black-e4-e5-2-nf3-19","black-e4-e5-2-nf3-20","black-e4-e5-2-nf3-21","black-e4-e5-2-nf3-22","black-e4-e5-2-nf3-23","black-e4-e5-2-nf3-24","black-e4-e5-2-nf3-25","black-e4-e5-2-nf3-26","black-e4-e5-2-nf3-27","black-e4-e5-2-nf3-28","black-e4-e5-2-nf3-29","black-e4-e5-2-nf3-30","black-e4-e5-2-nf3-31","black-e4-e5-2-nf3-32","black-e4-e5-2-nf3-33","black-e4-e5-2-nf3-34","black-e4-e5-2-nf3-35","black-e4-e5-2-nf3-36","black-e4-e5-2-nf3-37","black-e4-e5-2-nf3-38","black-e4-e5-2-nf3-39","black-e4-e5-2-nf3-40","black-e4-e5-2-nf3-41","black-e4-e5-2-nf3-42","black-e4-e5-2-nf3-43","black-e4-e5-2-nf3-44","black-e4-e5-2-nf3-45","black-e4-e5-2-nf3-46","black-e4-e5-2-nf3-47","black-e4-e5-2-nf3-48","black-e4-e5-2-nf3-49","black-e4-e5-2-nf3-50","black-e4-e5-2-nf3-51","black-e4-e5-2-nf3-52","black-e4-e5-2-nf3-53","black-e4-e5-2-nf3-54","black-e4-e5-2-nf3-55","black-e4-e5-2-nf3-56"],
        _module: "./lines/black-e4-e5.js",
        _export: "blackE4E5Sub1Lines",
        lines: []
      },
      {
        id: "black-e4-e5-sidelines",
        courseId: "black-e4-e5",
        side: "black",
        title: "1. e4 e5 Repertoire – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Bc4 Nf6 (23 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the 1. e4 e5 Repertoire.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3",
        lineCount: 23,
        lineIds: ["black-e4-e5-sidelines-01","black-e4-e5-sidelines-02","black-e4-e5-sidelines-03","black-e4-e5-sidelines-04","black-e4-e5-sidelines-05","black-e4-e5-sidelines-06","black-e4-e5-sidelines-07","black-e4-e5-sidelines-08","black-e4-e5-sidelines-09","black-e4-e5-sidelines-10","black-e4-e5-sidelines-11","black-e4-e5-sidelines-12","black-e4-e5-sidelines-13","black-e4-e5-sidelines-14","black-e4-e5-sidelines-15","black-e4-e5-sidelines-16","black-e4-e5-sidelines-17","black-e4-e5-sidelines-18","black-e4-e5-sidelines-19","black-e4-e5-sidelines-20","black-e4-e5-sidelines-21","black-e4-e5-sidelines-22","black-e4-e5-sidelines-23"],
        _module: "./lines/black-e4-e5.js",
        _export: "blackE4E5Sub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "alekhine-defense",
    title: "Alekhine Defense",
    subtitle: "1. e4 Nf6 2. e5 Nd5 (53 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Provoke White's central pawns forward with 1. e4 Nf6 in order to undermine and destroy the overextended center.",
    previewFEN: "rnbqkb1r/pppppppp/8/3nP3/8/8/PPPP1PPP/RNBQKBNR w KQkq - 1 3",
    lineCount: 53,
    searchIndex: "alekhine defense 1. e4 nf6 2. e5 nd5 53 repertoire lines black defenses provoke white's central pawns forward with 1. e4 nf6 in order to undermine and destroy the overextended center. alekhine defense 2. nc3 system 1. e4 nf6 2. nc3 d5 26 variations main line complete repertoire coverage after 2. nc3 building active piece play and precise tactical follow-ups. castle alekhine defense 2. e5 system 1. e4 nf6 2. e5 nd5 20 variations complete repertoire coverage after 2. e5 building active piece play and precise tactical follow-ups. pin attack blunder fianchetto alekhine defense sidelines deviations 1. e4 nf6 2. d3 nc6 7 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the alekhine defense. 4...qxd5 nf3 7...bxg7 o-o-o 2...d5 d4 5...cxd2+ bxd2 bxg7 6...bg4 be2 4...bf5 qe2 4...dxc3 fxe7 qxe7+ 4...ng4 4...nxc3 bxc3 c5 exf6 g6 3...nxd5 nxc3 f4 c4 qe4+ qf3 be6 dxc3 qxd1+ be3 bxf3 bc4 e6 5...nc6 6...nc6 qf6 5...e6 bd6 bb4 9...nc6 6...g6 bg7 5...cxd6 5...bf5 4...nd5 4...d5 exd6 qxd6 3...d6 nb6 3...nxc3 bf5 d6 3...nb6 a4 a5 bd3 bxd3 nxd5 exd5 bxf7+ kxf7 4...nb6 dxe5 2...nc6 3...e5 g3 bg5 nxe4",
    subCourses: [
      {
        id: "alekhine-defense-2-nc3",
        courseId: "alekhine-defense",
        side: "black",
        title: "Alekhine Defense – 2. Nc3 System",
        subtitle: "1. e4 Nf6 2. Nc3 d5 (26 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 2. Nc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppppppp/5n2/8/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq - 2 2",
        lineCount: 26,
        lineIds: ["alekhine-defense-2-nc3-01","alekhine-defense-2-nc3-02","alekhine-defense-2-nc3-03","alekhine-defense-2-nc3-04","alekhine-defense-2-nc3-05","alekhine-defense-2-nc3-06","alekhine-defense-2-nc3-07","alekhine-defense-2-nc3-08","alekhine-defense-2-nc3-09","alekhine-defense-2-nc3-10","alekhine-defense-2-nc3-11","alekhine-defense-2-nc3-12","alekhine-defense-2-nc3-13","alekhine-defense-2-nc3-14","alekhine-defense-2-nc3-15","alekhine-defense-2-nc3-16","alekhine-defense-2-nc3-17","alekhine-defense-2-nc3-18","alekhine-defense-2-nc3-19","alekhine-defense-2-nc3-20","alekhine-defense-2-nc3-21","alekhine-defense-2-nc3-22","alekhine-defense-2-nc3-23","alekhine-defense-2-nc3-24","alekhine-defense-2-nc3-25","alekhine-defense-2-nc3-26"],
        _module: "./lines/alekhine-defense.js",
        _export: "alekhineDefenseSub1Lines",
        lines: []
      },
      {
        id: "alekhine-defense-2-e5",
        courseId: "alekhine-defense",
        side: "black",
        title: "Alekhine Defense – 2. e5 System",
        subtitle: "1. e4 Nf6 2. e5 Nd5 (20 Variations)",
        category: "Black Defenses",
        description: "Complete repertoire coverage after 2. e5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2",
        lineCount: 20,
        lineIds: ["alekhine-defense-2-e5-01","alekhine-defense-2-e5-02","alekhine-defense-2-e5-03","alekhine-defense-2-e5-04","alekhine-defense-2-e5-05","alekhine-defense-2-e5-06","alekhine-defense-2-e5-07","alekhine-defense-2-e5-08","alekhine-defense-2-e5-09","alekhine-defense-2-e5-10","alekhine-defense-2-e5-11","alekhine-defense-2-e5-12","alekhine-defense-2-e5-13","alekhine-defense-2-e5-14","alekhine-defense-2-e5-15","alekhine-defense-2-e5-16","alekhine-defense-2-e5-17","alekhine-defense-2-e5-18","alekhine-defense-2-e5-19","alekhine-defense-2-e5-20"],
        _module: "./lines/alekhine-defense.js",
        _export: "alekhineDefenseSub2Lines",
        lines: []
      },
      {
        id: "alekhine-defense-sidelines",
        courseId: "alekhine-defense",
        side: "black",
        title: "Alekhine Defense – Sidelines & Deviations",
        subtitle: "1. e4 Nf6 2. d3 Nc6 (7 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Alekhine Defense.",
        previewFEN: "r1bqkb1r/pppppppp/2n2n2/8/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 7,
        lineIds: ["alekhine-defense-sidelines-01","alekhine-defense-sidelines-02","alekhine-defense-sidelines-03","alekhine-defense-sidelines-04","alekhine-defense-sidelines-05","alekhine-defense-sidelines-06","alekhine-defense-sidelines-07"],
        _module: "./lines/alekhine-defense.js",
        _export: "alekhineDefenseSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "queens-gambit-declined",
    title: "Queen's Gambit Declined",
    subtitle: "1. d4 d5 2. c4 e6 (37 Repertoire Lines)",
    category: "Black vs 1. d4",
    side: "black",
    description: "Classical 1. d4 d5 2. c4 e6 bastion holding the d5 stronghold and preparing harmonious counterplay.",
    previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 37,
    searchIndex: "queen's gambit declined 1. d4 d5 2. c4 e6 37 repertoire lines black vs 1. d4 classical 1. d4 d5 2. c4 e6 bastion holding the d5 stronghold and preparing harmonious counterplay. queen's gambit declined 3. nc3 system 1. d4 d5 2. c4 e6 3. nc3 be7 19 variations main line complete repertoire coverage after 3. nc3 building active piece play and precise tactical follow-ups. gambit castle queen's gambit declined 3. nf3 system 1. d4 d5 2. c4 e6 3. nf3 be7 10 variations complete repertoire coverage after 3. nf3 building active piece play and precise tactical follow-ups. catalan attack queen's gambit declined sidelines deviations 1. d4 d5 2. c4 e6 3. e3 8 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the queen's gambit declined. 8...qxe7 nxe4 dxe4 3...be7 bf4 nf6 6...bf5 5...o-o bd3 c5 5...nf6 nxf6+ bxf6 bxd3 5...h6 nxc3 be2 o-o qc2 qb3 qb6 8...nd7 h5 nh6 8...bg6 5...c6 g6 7...be6 nd7 h3 g5 h6 6...c6 nbd7 7...nbd7 nh5 b3 b6 4...nf6 cxd5 7...ne4 bg3 nxg3 rc1 c6 3...nf6 exd5 3...exd5 4...a5 bd2 axb4 a3 2...e6 bd6",
    subCourses: [
      {
        id: "queens-gambit-declined-3-nc3",
        courseId: "queens-gambit-declined",
        side: "black",
        title: "Queen's Gambit Declined – 3. Nc3 System",
        subtitle: "1. d4 d5 2. c4 e6 3. Nc3 Be7 (19 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. Nc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3",
        lineCount: 19,
        lineIds: ["queens-gambit-declined-3-nc3-01","queens-gambit-declined-3-nc3-02","queens-gambit-declined-3-nc3-03","queens-gambit-declined-3-nc3-04","queens-gambit-declined-3-nc3-05","queens-gambit-declined-3-nc3-06","queens-gambit-declined-3-nc3-07","queens-gambit-declined-3-nc3-08","queens-gambit-declined-3-nc3-09","queens-gambit-declined-3-nc3-10","queens-gambit-declined-3-nc3-11","queens-gambit-declined-3-nc3-12","queens-gambit-declined-3-nc3-13","queens-gambit-declined-3-nc3-14","queens-gambit-declined-3-nc3-15","queens-gambit-declined-3-nc3-16","queens-gambit-declined-3-nc3-17","queens-gambit-declined-3-nc3-18","queens-gambit-declined-3-nc3-19"],
        _module: "./lines/queens-gambit-declined.js",
        _export: "queensGambitDeclinedSub1Lines",
        lines: []
      },
      {
        id: "queens-gambit-declined-3-nf3",
        courseId: "queens-gambit-declined",
        side: "black",
        title: "Queen's Gambit Declined – 3. Nf3 System",
        subtitle: "1. d4 d5 2. c4 e6 3. Nf3 Be7 (10 Variations)",
        category: "Black vs 1. d4",
        description: "Complete repertoire coverage after 3. Nf3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq - 1 3",
        lineCount: 10,
        lineIds: ["queens-gambit-declined-3-nf3-01","queens-gambit-declined-3-nf3-02","queens-gambit-declined-3-nf3-03","queens-gambit-declined-3-nf3-04","queens-gambit-declined-3-nf3-05","queens-gambit-declined-3-nf3-06","queens-gambit-declined-3-nf3-07","queens-gambit-declined-3-nf3-08","queens-gambit-declined-3-nf3-09","queens-gambit-declined-3-nf3-10"],
        _module: "./lines/queens-gambit-declined.js",
        _export: "queensGambitDeclinedSub2Lines",
        lines: []
      },
      {
        id: "queens-gambit-declined-sidelines",
        courseId: "queens-gambit-declined",
        side: "black",
        title: "Queen's Gambit Declined – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. c4 e6 3. e3 (8 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Queen's Gambit Declined.",
        previewFEN: "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/4P3/PP3PPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 8,
        lineIds: ["queens-gambit-declined-sidelines-01","queens-gambit-declined-sidelines-02","queens-gambit-declined-sidelines-03","queens-gambit-declined-sidelines-04","queens-gambit-declined-sidelines-05","queens-gambit-declined-sidelines-06","queens-gambit-declined-sidelines-07","queens-gambit-declined-sidelines-08"],
        _module: "./lines/queens-gambit-declined.js",
        _export: "queensGambitDeclinedSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "queens-gambit-accepted",
    title: "Queen's Gambit Accepted",
    subtitle: "1. d4 d5 2. c4 dxc4 (51 Repertoire Lines)",
    category: "Black vs 1. d4",
    side: "black",
    description: "Active 2... dxc4 counterplay releasing central tension early to strike back with ...c5 and free piece development.",
    previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 51,
    searchIndex: "queen's gambit accepted 1. d4 d5 2. c4 dxc4 51 repertoire lines black vs 1. d4 active 2... dxc4 counterplay releasing central tension early to strike back with ...c5 and free piece development. queen's gambit accepted 3. nf3 system 1. d4 d5 2. c4 dxc4 3. nf3 nf6 20 variations main line complete repertoire coverage after 3. nf3 building active piece play and precise tactical follow-ups. pin gambit castle reti queen's gambit accepted 3. e4 system 1. d4 d5 2. c4 dxc4 3. e4 e5 12 variations complete repertoire coverage after 3. e4 building active piece play and precise tactical follow-ups. queen's gambit accepted 3. e3 system 1. d4 d5 2. c4 dxc4 3. e3 nf6 4. bxc4 e6 7 variations complete repertoire coverage after 3. e3 building active piece play and precise tactical follow-ups. queen's gambit accepted sidelines deviations 1. d4 d5 2. c4 dxc4 3. nc3 12 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the queen's gambit accepted. punish attack 3...nf6 7...be7 o-o re1 8...o-o a3 a6 b3 5...b5 a4 b4 5...e5 dxe5 qxd1+ 5...e6 6...b4 na2 bg5 ne4 8...nb6 bxa6 rxa6 6...bb4 nd5 nxe5 exd4 nb1 nxe4 bf4 be3 bb7 5...c5 cxd4 3...e5 13...na5 bb3 nxb3 6...exd4 nxd4 ne7 qxd4 8...bc5 nc6 5...bxd2+ nbxd2 6...ne7 qa4+ nbc6 4...bb4+ nbd2 ndb5 na6 be2 be6 6...cxd4 nge2 4...qxd1+ kxd1 6...cxd5 exd5 bd6 4...exd4 nxd1 nxd5 bg2 4...e5 nb6 2...dxc4",
    subCourses: [
      {
        id: "queens-gambit-accepted-3-nf3",
        courseId: "queens-gambit-accepted",
        side: "black",
        title: "Queen's Gambit Accepted – 3. Nf3 System",
        subtitle: "1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 (20 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. Nf3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pP4/5N2/PP2PPPP/RNBQKB1R b KQkq - 1 3",
        lineCount: 20,
        lineIds: ["queens-gambit-accepted-3-nf3-01","queens-gambit-accepted-3-nf3-02","queens-gambit-accepted-3-nf3-03","queens-gambit-accepted-3-nf3-04","queens-gambit-accepted-3-nf3-05","queens-gambit-accepted-3-nf3-06","queens-gambit-accepted-3-nf3-07","queens-gambit-accepted-3-nf3-08","queens-gambit-accepted-3-nf3-09","queens-gambit-accepted-3-nf3-10","queens-gambit-accepted-3-nf3-11","queens-gambit-accepted-3-nf3-12","queens-gambit-accepted-3-nf3-13","queens-gambit-accepted-3-nf3-14","queens-gambit-accepted-3-nf3-15","queens-gambit-accepted-3-nf3-16","queens-gambit-accepted-3-nf3-17","queens-gambit-accepted-3-nf3-18","queens-gambit-accepted-3-nf3-19","queens-gambit-accepted-3-nf3-20"],
        _module: "./lines/queens-gambit-accepted.js",
        _export: "queensGambitAcceptedSub1Lines",
        lines: []
      },
      {
        id: "queens-gambit-accepted-3-e4",
        courseId: "queens-gambit-accepted",
        side: "black",
        title: "Queen's Gambit Accepted – 3. e4 System",
        subtitle: "1. d4 d5 2. c4 dxc4 3. e4 e5 (12 Variations)",
        category: "Black vs 1. d4",
        description: "Complete repertoire coverage after 3. e4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pPP3/8/PP3PPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 12,
        lineIds: ["queens-gambit-accepted-3-e4-01","queens-gambit-accepted-3-e4-02","queens-gambit-accepted-3-e4-03","queens-gambit-accepted-3-e4-04","queens-gambit-accepted-3-e4-05","queens-gambit-accepted-3-e4-06","queens-gambit-accepted-3-e4-07","queens-gambit-accepted-3-e4-08","queens-gambit-accepted-3-e4-09","queens-gambit-accepted-3-e4-10","queens-gambit-accepted-3-e4-11","queens-gambit-accepted-3-e4-12"],
        _module: "./lines/queens-gambit-accepted.js",
        _export: "queensGambitAcceptedSub2Lines",
        lines: []
      },
      {
        id: "queens-gambit-accepted-3-e3",
        courseId: "queens-gambit-accepted",
        side: "black",
        title: "Queen's Gambit Accepted – 3. e3 System",
        subtitle: "1. d4 d5 2. c4 dxc4 3. e3 Nf6 4. Bxc4 e6 (7 Variations)",
        category: "Black vs 1. d4",
        description: "Complete repertoire coverage after 3. e3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pP4/4P3/PP3PPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 7,
        lineIds: ["queens-gambit-accepted-3-e3-01","queens-gambit-accepted-3-e3-02","queens-gambit-accepted-3-e3-03","queens-gambit-accepted-3-e3-04","queens-gambit-accepted-3-e3-05","queens-gambit-accepted-3-e3-06","queens-gambit-accepted-3-e3-07"],
        _module: "./lines/queens-gambit-accepted.js",
        _export: "queensGambitAcceptedSub3Lines",
        lines: []
      },
      {
        id: "queens-gambit-accepted-sidelines",
        courseId: "queens-gambit-accepted",
        side: "black",
        title: "Queen's Gambit Accepted – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. c4 dxc4 3. Nc3 (12 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Queen's Gambit Accepted.",
        previewFEN: "rnbqkbnr/ppp1pppp/8/8/2pP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3",
        lineCount: 12,
        lineIds: ["queens-gambit-accepted-sidelines-01","queens-gambit-accepted-sidelines-02","queens-gambit-accepted-sidelines-03","queens-gambit-accepted-sidelines-04","queens-gambit-accepted-sidelines-05","queens-gambit-accepted-sidelines-06","queens-gambit-accepted-sidelines-07","queens-gambit-accepted-sidelines-08","queens-gambit-accepted-sidelines-09","queens-gambit-accepted-sidelines-10","queens-gambit-accepted-sidelines-11","queens-gambit-accepted-sidelines-12"],
        _module: "./lines/queens-gambit-accepted.js",
        _export: "queensGambitAcceptedSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "tarrasch-defense",
    title: "Tarrasch Defense",
    subtitle: "1. d4 d5 2. c4 e6 3. Nc3 c5 (21 Repertoire Lines)",
    category: "Black vs 1. d4",
    side: "black",
    description: "Energetic 3... c5 counter-strike trading static pawn perfection for wide-open diagonals and active piece play.",
    previewFEN: "rnbqkbnr/pp3ppp/4p3/2pp4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4",
    lineCount: 21,
    searchIndex: "tarrasch defense 1. d4 d5 2. c4 e6 3. nc3 c5 21 repertoire lines black vs 1. d4 energetic 3... c5 counter-strike trading static pawn perfection for wide-open diagonals and active piece play. tarrasch defense 4. cxd5 system 1. d4 d5 2. c4 e6 3. nc3 c5 4. cxd5 cxd4 15 variations main line complete repertoire coverage after 4. cxd5 building active piece play and precise tactical follow-ups. pin gambit attack defense tarrasch punish counterattack mate discovered castle tarrasch defense sidelines deviations 1. d4 d5 2. c4 e6 3. nc3 c5 4. e3 6 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the tarrasch defense. schara 5.qxd4 bb4 bc5 setup refuting 8.nb5 pressuring f2 isolated 6...exd5 nf3 7...nf6 qxb7 nc6 nf6 8...be6 e4 9...o-o a3 qc7 qb3 na6 qxd1+ qe7 bg5 qb6 5...nc6 exd5 be2 dxc4 a6 6...d4 nd5 ne7 ne4 f5 3...c5 dxc5",
    subCourses: [
      {
        id: "tarrasch-defense-4-cxd5",
        courseId: "tarrasch-defense",
        side: "black",
        title: "Tarrasch Defense – 4. cxd5 System",
        subtitle: "1. d4 d5 2. c4 e6 3. Nc3 c5 4. cxd5 cxd4 (15 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4. cxd5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/pp3ppp/4p3/2pP4/3P4/2N5/PP2PPPP/R1BQKBNR b KQkq - 0 4",
        lineCount: 15,
        lineIds: ["tarrasch-defense-4-cxd5-01","tarrasch-defense-4-cxd5-02","tarrasch-defense-4-cxd5-03","tarrasch-defense-4-cxd5-04","tarrasch-defense-4-cxd5-05","tarrasch-defense-4-cxd5-06","tarrasch-defense-4-cxd5-07","tarrasch-defense-4-cxd5-08","tarrasch-defense-4-cxd5-09","tarrasch-defense-4-cxd5-10","tarrasch-defense-4-cxd5-11","tarrasch-defense-4-cxd5-12","tarrasch-defense-4-cxd5-13","tarrasch-defense-4-cxd5-14","tarrasch-defense-4-cxd5-15"],
        _module: "./lines/tarrasch-defense.js",
        _export: "tarraschDefenseSub1Lines",
        lines: []
      },
      {
        id: "tarrasch-defense-sidelines",
        courseId: "tarrasch-defense",
        side: "black",
        title: "Tarrasch Defense – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. c4 e6 3. Nc3 c5 4. e3 (6 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Tarrasch Defense.",
        previewFEN: "rnbqkbnr/pp3ppp/4p3/2pp4/2PP4/2N1P3/PP3PPP/R1BQKBNR b KQkq - 0 4",
        lineCount: 6,
        lineIds: ["tarrasch-defense-sidelines-01","tarrasch-defense-sidelines-02","tarrasch-defense-sidelines-03","tarrasch-defense-sidelines-04","tarrasch-defense-sidelines-05","tarrasch-defense-sidelines-06"],
        _module: "./lines/tarrasch-defense.js",
        _export: "tarraschDefenseSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "grunfeld-defense",
    title: "Grünfeld Defense",
    subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 (26 Repertoire Lines)",
    category: "Indian Defenses",
    side: "black",
    description: "Hypermodern 3... d5 counter-attack bombarding White's broad center with ...Bg7, ...c5, and tactical piece pressure.",
    previewFEN: "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4",
    lineCount: 26,
    searchIndex: "gr nfeld defense 1. d4 nf6 2. c4 g6 3. nc3 d5 26 repertoire lines indian defenses hypermodern 3... d5 counter-attack bombarding white's broad center with ...bg7 ...c5 and tactical piece pressure. gr nfeld defense 4. nf3 system 1. d4 nf6 2. c4 g6 3. nc3 d5 4. nf3 bg7 13 variations main line complete repertoire coverage after 4. nf3 building active piece play and precise tactical follow-ups. fianchetto grunfeld castle attack gr nfeld defense 4. cxd5 system 1. d4 nf6 2. c4 g6 3. nc3 d5 4. cxd5 nxd5 5. e4 nxc3 5 variations complete repertoire coverage after 4. cxd5 building active piece play and precise tactical follow-ups. mate gr nfeld defense 4. bg5 system 1. d4 nf6 2. c4 g6 3. nc3 d5 4. bg5 ne4 4 variations complete repertoire coverage after 4. bg5 building active piece play and precise tactical follow-ups. gr nfeld defense sidelines deviations 1. d4 nf6 2. c4 g6 3. nc3 d5 4. bf4 4 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the gr nfeld defense. 6...dxe4 ne5 9...nc6 bxc3 7...qa5 5...ne4 nxg5 7...e6 exd5 nd2 qxd4 8...c5 qxd5 7...dxc4 e3 b5 be2 dxc4 qd2 h6 be3 cxd4 qa4+ qd7 rc1 na6 6...bg7 o-o 11...na5 bd3 14...qd6 e5 qd5 kg1 qe6 13...rxf1+ qxf1 nc4 6...c6 ne2 qa5+ 6...dxc4 be6 5...o-o 4...bg7 3...d5",
    subCourses: [
      {
        id: "grunfeld-defense-4-nf3",
        courseId: "grunfeld-defense",
        side: "black",
        title: "Grünfeld Defense – 4. Nf3 System",
        subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. Nf3 Bg7 (13 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4. Nf3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq - 1 4",
        lineCount: 13,
        lineIds: ["grunfeld-defense-4-nf3-01","grunfeld-defense-4-nf3-02","grunfeld-defense-4-nf3-03","grunfeld-defense-4-nf3-04","grunfeld-defense-4-nf3-05","grunfeld-defense-4-nf3-06","grunfeld-defense-4-nf3-07","grunfeld-defense-4-nf3-08","grunfeld-defense-4-nf3-09","grunfeld-defense-4-nf3-10","grunfeld-defense-4-nf3-11","grunfeld-defense-4-nf3-12","grunfeld-defense-4-nf3-13"],
        _module: "./lines/grunfeld-defense.js",
        _export: "grunfeldDefenseSub1Lines",
        lines: []
      },
      {
        id: "grunfeld-defense-4-cxd5",
        courseId: "grunfeld-defense",
        side: "black",
        title: "Grünfeld Defense – 4. cxd5 System",
        subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. cxd5 Nxd5 5. e4 Nxc3 (5 Variations)",
        category: "Indian Defenses",
        description: "Complete repertoire coverage after 4. cxd5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp1pp1p/5np1/3P4/3P4/2N5/PP2PPPP/R1BQKBNR b KQkq - 0 4",
        lineCount: 5,
        lineIds: ["grunfeld-defense-4-cxd5-01","grunfeld-defense-4-cxd5-02","grunfeld-defense-4-cxd5-03","grunfeld-defense-4-cxd5-04","grunfeld-defense-4-cxd5-05"],
        _module: "./lines/grunfeld-defense.js",
        _export: "grunfeldDefenseSub2Lines",
        lines: []
      },
      {
        id: "grunfeld-defense-4-bg5",
        courseId: "grunfeld-defense",
        side: "black",
        title: "Grünfeld Defense – 4. Bg5 System",
        subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. Bg5 Ne4 (4 Variations)",
        category: "Indian Defenses",
        description: "Complete repertoire coverage after 4. Bg5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/ppp1pp1p/5np1/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 1 4",
        lineCount: 4,
        lineIds: ["grunfeld-defense-4-bg5-01","grunfeld-defense-4-bg5-02","grunfeld-defense-4-bg5-03","grunfeld-defense-4-bg5-04"],
        _module: "./lines/grunfeld-defense.js",
        _export: "grunfeldDefenseSub3Lines",
        lines: []
      },
      {
        id: "grunfeld-defense-sidelines",
        courseId: "grunfeld-defense",
        side: "black",
        title: "Grünfeld Defense – Sidelines & Deviations",
        subtitle: "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. Bf4 (4 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Grünfeld Defense.",
        previewFEN: "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP1B2/2N5/PP2PPPP/R2QKBNR b KQkq - 1 4",
        lineCount: 4,
        lineIds: ["grunfeld-defense-sidelines-01","grunfeld-defense-sidelines-02","grunfeld-defense-sidelines-03","grunfeld-defense-sidelines-04"],
        _module: "./lines/grunfeld-defense.js",
        _export: "grunfeldDefenseSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "benoni-defense",
    title: "Benoni Defense",
    subtitle: "1. d4 Nf6 2. c4 c5 3. d5 (45 Repertoire Lines)",
    category: "Indian Defenses",
    side: "black",
    description: "Unbalanced, aggressive 1. d4 Nf6 2. c4 c5 counter-attack fighting for queenside majority play and dark-square initiative.",
    previewFEN: "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
    lineCount: 45,
    searchIndex: "benoni defense 1. d4 nf6 2. c4 c5 3. d5 45 repertoire lines indian defenses unbalanced aggressive 1. d4 nf6 2. c4 c5 counter-attack fighting for queenside majority play and dark-square initiative. benoni defense 4. nc3 system 1. d4 nf6 2. c4 c5 3. d5 e6 4. nc3 exd5 44 variations main line complete repertoire coverage after 4. nc3 building active piece play and precise tactical follow-ups. mate pin fianchetto castle attack benoni defense fork benoni defense sidelines deviations 1. d4 nf6 2. c4 c5 3. d5 e6 4. dxe6 1 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the benoni defense. 13...qb6+ kh1 ng4 qd4 qxd4+ 12...re8 e5 dxe5 11...b4 nb5 qb6+ na4 re8 6...g6 bg5 bg7 8...a6 nf3 o-o 4...exd5 nxd5 a6 8...bg4 be2 bxf3 bd3 9...b5 bxb5 nxe4 h6 6...h6 bxf6 qxf6 f3 12...ne5 na3 bd7 11...a6 h3 11...ng4 qb6 bf4 8...nfd7 fxe6 10...re8 7...bg7 e4 12...f5 ng5 fxe4 a4 nc4 11...nxe4 bxe4 bxc3+ ne4 bc4 nb6 nd7 nxe5 rxe5 pawns exf5 be3 pawn 3...e6",
    subCourses: [
      {
        id: "benoni-defense-4-nc3",
        courseId: "benoni-defense",
        side: "black",
        title: "Benoni Defense – 4. Nc3 System",
        subtitle: "1. d4 Nf6 2. c4 c5 3. d5 e6 4. Nc3 exd5 (44 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4. Nc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 4",
        lineCount: 44,
        lineIds: ["benoni-defense-4-nc3-01","benoni-defense-4-nc3-02","benoni-defense-4-nc3-03","benoni-defense-4-nc3-04","benoni-defense-4-nc3-05","benoni-defense-4-nc3-06","benoni-defense-4-nc3-07","benoni-defense-4-nc3-08","benoni-defense-4-nc3-09","benoni-defense-4-nc3-10","benoni-defense-4-nc3-11","benoni-defense-4-nc3-12","benoni-defense-4-nc3-13","benoni-defense-4-nc3-14","benoni-defense-4-nc3-15","benoni-defense-4-nc3-16","benoni-defense-4-nc3-17","benoni-defense-4-nc3-18","benoni-defense-4-nc3-19","benoni-defense-4-nc3-20","benoni-defense-4-nc3-21","benoni-defense-4-nc3-22","benoni-defense-4-nc3-23","benoni-defense-4-nc3-24","benoni-defense-4-nc3-25","benoni-defense-4-nc3-26","benoni-defense-4-nc3-27","benoni-defense-4-nc3-28","benoni-defense-4-nc3-29","benoni-defense-4-nc3-30","benoni-defense-4-nc3-31","benoni-defense-4-nc3-32","benoni-defense-4-nc3-33","benoni-defense-4-nc3-34","benoni-defense-4-nc3-35","benoni-defense-4-nc3-36","benoni-defense-4-nc3-37","benoni-defense-4-nc3-38","benoni-defense-4-nc3-39","benoni-defense-4-nc3-40","benoni-defense-4-nc3-41","benoni-defense-4-nc3-42","benoni-defense-4-nc3-43","benoni-defense-4-nc3-44"],
        _module: "./lines/benoni-defense.js",
        _export: "benoniDefenseSub1Lines",
        lines: []
      },
      {
        id: "benoni-defense-sidelines",
        courseId: "benoni-defense",
        side: "black",
        title: "Benoni Defense – Sidelines & Deviations",
        subtitle: "1. d4 Nf6 2. c4 c5 3. d5 e6 4. dxe6 (1 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Benoni Defense.",
        previewFEN: "rnbqkb1r/pp1p1ppp/4Pn2/2p5/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 4",
        lineCount: 1,
        lineIds: ["benoni-defense-sidelines-01"],
        _module: "./lines/benoni-defense.js",
        _export: "benoniDefenseSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "budapest-gambit",
    title: "Budapest Gambit",
    subtitle: "1. d4 Nf6 2. c4 e5 (32 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "Shock 1. d4 players on move two with 1. d4 Nf6 2. c4 e5, seizing immediate tactical counterplay and mating traps.",
    previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 32,
    searchIndex: "budapest gambit 1. d4 nf6 2. c4 e5 32 repertoire lines black gambits shock 1. d4 players on move two with 1. d4 nf6 2. c4 e5 seizing immediate tactical counterplay and mating traps. budapest gambit 3. dxe5 system 1. d4 nf6 2. c4 e5 3. dxe5 ng4 27 variations main line complete repertoire coverage after 3. dxe5 building active piece play and precise tactical follow-ups. sacrifice gambit castle attack budapest pin endgame trap checkmate mate budapest gambit sidelines deviations 1. d4 nf6 2. c4 e5 3. d5 5 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the budapest gambit. nh3 nc3 e6 qd4 5...nc6 h3 ngxe5 7...ngxe5 o-o nxf3+ 10...d6 e3 qd5 qe7 5...d6 exd6 cxd6 7...ncxe5 axb4 nd3# 6...a5 3...ng4 nxe5 4...nxe5 nf3 nbc6 b3 5...nec6 bc5 8...nxe5 bxe5 bxd2+ 6...bb4+ qh4+ be2 d6 nd2 g3 b6 3...bc5 2...e5 exd4 e4",
    subCourses: [
      {
        id: "budapest-gambit-3-dxe5",
        courseId: "budapest-gambit",
        side: "black",
        title: "Budapest Gambit – 3. dxe5 System",
        subtitle: "1. d4 Nf6 2. c4 e5 3. dxe5 Ng4 (27 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. dxe5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4P3/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 27,
        lineIds: ["budapest-gambit-3-dxe5-01","budapest-gambit-3-dxe5-02","budapest-gambit-3-dxe5-03","budapest-gambit-3-dxe5-04","budapest-gambit-3-dxe5-05","budapest-gambit-3-dxe5-06","budapest-gambit-3-dxe5-07","budapest-gambit-3-dxe5-08","budapest-gambit-3-dxe5-09","budapest-gambit-3-dxe5-10","budapest-gambit-3-dxe5-11","budapest-gambit-3-dxe5-12","budapest-gambit-3-dxe5-13","budapest-gambit-3-dxe5-14","budapest-gambit-3-dxe5-15","budapest-gambit-3-dxe5-16","budapest-gambit-3-dxe5-17","budapest-gambit-3-dxe5-18","budapest-gambit-3-dxe5-19","budapest-gambit-3-dxe5-20","budapest-gambit-3-dxe5-21","budapest-gambit-3-dxe5-22","budapest-gambit-3-dxe5-23","budapest-gambit-3-dxe5-24","budapest-gambit-3-dxe5-25","budapest-gambit-3-dxe5-26","budapest-gambit-3-dxe5-27"],
        _module: "./lines/budapest-gambit.js",
        _export: "budapestGambitSub1Lines",
        lines: []
      },
      {
        id: "budapest-gambit-sidelines",
        courseId: "budapest-gambit",
        side: "black",
        title: "Budapest Gambit – Sidelines & Deviations",
        subtitle: "1. d4 Nf6 2. c4 e5 3. d5 (5 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Budapest Gambit.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/3Pp3/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 5,
        lineIds: ["budapest-gambit-sidelines-01","budapest-gambit-sidelines-02","budapest-gambit-sidelines-03","budapest-gambit-sidelines-04","budapest-gambit-sidelines-05"],
        _module: "./lines/budapest-gambit.js",
        _export: "budapestGambitSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "stafford-gambit",
    title: "Stafford Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 (59 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "Tricky Petroff gambit (3. Nxe5 Nc6 4. Nxc6 dxc6) unleashing rapid piece attacks and lethal mating patterns.",
    previewFEN: "r1bqkb1r/pppp1ppp/2n2n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq - 1 4",
    lineCount: 59,
    searchIndex: "stafford gambit 1. e4 e5 2. nf3 nf6 3. nxe5 nc6 59 repertoire lines black gambits tricky petroff gambit 3. nxe5 nc6 4. nxc6 dxc6 unleashing rapid piece attacks and lethal mating patterns. stafford gambit 5. d3 system 1. e4 e5 2. nf3 nf6 3. nxe5 nc6 4. nxc6 dxc6 5. d3 bc5 25 variations main line complete repertoire coverage after 5. d3 building active piece play and precise tactical follow-ups. checkmate mate gambit stafford pin sacrifice attack castle stafford gambit 5. nc3 system 1. e4 e5 2. nf3 nf6 3. nxe5 nc6 4. nxc6 dxc6 5. nc3 bc5 18 variations complete repertoire coverage after 5. nc3 building active piece play and precise tactical follow-ups. discovered punish stafford gambit 5. e5 system 1. e4 e5 2. nf3 nf6 3. nxe5 nc6 4. nxc6 dxc6 5. e5 ne4 8 variations complete repertoire coverage after 5. e5 building active piece play and precise tactical follow-ups. fork stafford gambit sidelines deviations 1. e4 e5 2. nf3 nf6 3. nxe5 nc6 4. nxf7 8 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the stafford gambit. bishop guillotine double 9...qe5+ kg1 qd4+ 6...h5 ng4 8...bxe3 qf3 qg5 5...bc5 be3 bxe3 8...qd6 hxg4 8...ng4 bxg4 6...nxe4 dxe4 bxf2+ 7...nxe4+ qxd1 g3 qe2 bg5 8...qh4+ qxg3+ qe5 nxg3 qxg3# 6...ng4 nf2 nxf2 qh2# be2 bh3 ke2 qf2# knight spiral hook 10...bxh3 bxf7+ kxf7 9...bxf2+ kh1 qg3 d4 bxd4 bd3 kf1 be6 8...nxf2 nxd1 7...qh4 qxh2# rxf2 qxf2+ nxh3+ bg4+ 9...kf8 gxh3 qxh3# qh5 nxe4+ poisoned center 9...qxd1 qxc2+ 7...bxf2+ kxf2 5...ne4 qh4+ h3 qxc1 8...nd4 nxb3 6...b5 dxc6+ bxc4 bxb5 qxd5 7...qe8+ qxe2+ a5 3...nc6 nxe4 4...dxc6 nh5",
    subCourses: [
      {
        id: "stafford-gambit-5-d3",
        courseId: "stafford-gambit",
        side: "black",
        title: "Stafford Gambit – 5. d3 System",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 4. Nxc6 dxc6 5. d3 Bc5 (25 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 5. d3, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/ppp2ppp/2p2n2/8/4P3/3P4/PPP2PPP/RNBQKB1R b KQkq - 0 5",
        lineCount: 25,
        lineIds: ["stafford-gambit-5-d3-01","stafford-gambit-5-d3-02","stafford-gambit-5-d3-03","stafford-gambit-5-d3-04","stafford-gambit-5-d3-05","stafford-gambit-5-d3-06","stafford-gambit-5-d3-07","stafford-gambit-5-d3-08","stafford-gambit-5-d3-09","stafford-gambit-5-d3-10","stafford-gambit-5-d3-11","stafford-gambit-5-d3-12","stafford-gambit-5-d3-13","stafford-gambit-5-d3-14","stafford-gambit-5-d3-15","stafford-gambit-5-d3-16","stafford-gambit-5-d3-17","stafford-gambit-5-d3-18","stafford-gambit-5-d3-19","stafford-gambit-5-d3-20","stafford-gambit-5-d3-21","stafford-gambit-5-d3-22","stafford-gambit-5-d3-23","stafford-gambit-5-d3-24","stafford-gambit-5-d3-25"],
        _module: "./lines/stafford-gambit.js",
        _export: "staffordGambitSub1Lines",
        lines: []
      },
      {
        id: "stafford-gambit-5-nc3",
        courseId: "stafford-gambit",
        side: "black",
        title: "Stafford Gambit – 5. Nc3 System",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 4. Nxc6 dxc6 5. Nc3 Bc5 (18 Variations)",
        category: "Black Gambits",
        description: "Complete repertoire coverage after 5. Nc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/ppp2ppp/2p2n2/8/4P3/2N5/PPPP1PPP/R1BQKB1R b KQkq - 1 5",
        lineCount: 18,
        lineIds: ["stafford-gambit-5-nc3-01","stafford-gambit-5-nc3-02","stafford-gambit-5-nc3-03","stafford-gambit-5-nc3-04","stafford-gambit-5-nc3-05","stafford-gambit-5-nc3-06","stafford-gambit-5-nc3-07","stafford-gambit-5-nc3-08","stafford-gambit-5-nc3-09","stafford-gambit-5-nc3-10","stafford-gambit-5-nc3-11","stafford-gambit-5-nc3-12","stafford-gambit-5-nc3-13","stafford-gambit-5-nc3-14","stafford-gambit-5-nc3-15","stafford-gambit-5-nc3-16","stafford-gambit-5-nc3-17","stafford-gambit-5-nc3-18"],
        _module: "./lines/stafford-gambit.js",
        _export: "staffordGambitSub2Lines",
        lines: []
      },
      {
        id: "stafford-gambit-5-e5",
        courseId: "stafford-gambit",
        side: "black",
        title: "Stafford Gambit – 5. e5 System",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 4. Nxc6 dxc6 5. e5 Ne4 (8 Variations)",
        category: "Black Gambits",
        description: "Complete repertoire coverage after 5. e5, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkb1r/ppp2ppp/2p2n2/4P3/8/8/PPPP1PPP/RNBQKB1R b KQkq - 0 5",
        lineCount: 8,
        lineIds: ["stafford-gambit-5-e5-01","stafford-gambit-5-e5-02","stafford-gambit-5-e5-03","stafford-gambit-5-e5-04","stafford-gambit-5-e5-05","stafford-gambit-5-e5-06","stafford-gambit-5-e5-07","stafford-gambit-5-e5-08"],
        _module: "./lines/stafford-gambit.js",
        _export: "staffordGambitSub3Lines",
        lines: []
      },
      {
        id: "stafford-gambit-sidelines",
        courseId: "stafford-gambit",
        side: "black",
        title: "Stafford Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 4. Nxf7 (8 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Stafford Gambit.",
        previewFEN: "r1bqkb1r/pppp1Npp/2n2n2/8/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 4",
        lineCount: 8,
        lineIds: ["stafford-gambit-sidelines-01","stafford-gambit-sidelines-02","stafford-gambit-sidelines-03","stafford-gambit-sidelines-04","stafford-gambit-sidelines-05","stafford-gambit-sidelines-06","stafford-gambit-sidelines-07","stafford-gambit-sidelines-08"],
        _module: "./lines/stafford-gambit.js",
        _export: "staffordGambitSub4Lines",
        lines: []
      }
    ]
  },
  {
    id: "rousseau-gambit",
    title: "Rousseau Gambit",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 f5 (55 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "Aggressive 3... f5 counter-gambit against the Italian Game, seizing open files and tactical initiative.",
    previewFEN: "r1bqkbnr/pppp2pp/2n5/4pp2/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
    lineCount: 55,
    searchIndex: "rousseau gambit 1. e4 e5 2. nf3 nc6 3. bc4 f5 55 repertoire lines black gambits aggressive 3... f5 counter-gambit against the italian game seizing open files and tactical initiative. rousseau gambit 4. exf5 system 1. e4 e5 2. nf3 nc6 3. bc4 f5 4. exf5 e4 35 variations main line complete repertoire coverage after 4. exf5 building active piece play and precise tactical follow-ups. mate gambit trap attack pin castle rousseau gambit 4. d3 system 1. e4 e5 2. nf3 nc6 3. bc4 f5 4. d3 bc5 14 variations complete repertoire coverage after 4. d3 building active piece play and precise tactical follow-ups. checkmate fork rousseau gambit sidelines deviations 1. e4 e5 2. nf3 nc6 3. bc4 f5 4. d4 6 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the rousseau gambit. rampage g2 raid rook robbery 8...qxf5 nf6 9...exd3+ qe2 dxe2 9...ne5 cxb4 nxd3+ 10...bxf5 c3 nf3+ 7...nf6 qg5 h6 9...nf6 g7+ nxh5 6...qg5 qxg2 4...e4 nd4 5...qe7 exf3 f6 nxf6 8...d5 bb3 nxb3 7...nd4 qd1 nxc2+ 7...bxc6 bxd5 qe3 6...nf6 7...qxf5 nc3 ne5 bxb7 rb8 ne2 a6 bg4 be6 dxc2 8...bb4+ bd2 nge7 qh4 bxf5 qxh1 be3 guillotine mating 11...f3 gxf3 d5 4...bc5 o-o 7...o-o nxc6 bxc6 f4 bg5 be7 6...qh4 qf3 9...bg4 fxg3 9...nxf2 nxh3+ 5...f4 bf7+ kf8 nxh8 qxf2# qd2 4...exd4 nxd4 3...f5 fxe4 bxg8 rxg8 ng5 qxg5",
    subCourses: [
      {
        id: "rousseau-gambit-4-exf5",
        courseId: "rousseau-gambit",
        side: "black",
        title: "Rousseau Gambit – 4. exf5 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 f5 4. exf5 e4 (35 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 4. exf5, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp2pp/2n5/4pP2/2B5/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4",
        lineCount: 35,
        lineIds: ["rousseau-gambit-4-exf5-01","rousseau-gambit-4-exf5-02","rousseau-gambit-4-exf5-03","rousseau-gambit-4-exf5-04","rousseau-gambit-4-exf5-05","rousseau-gambit-4-exf5-06","rousseau-gambit-4-exf5-07","rousseau-gambit-4-exf5-08","rousseau-gambit-4-exf5-09","rousseau-gambit-4-exf5-10","rousseau-gambit-4-exf5-11","rousseau-gambit-4-exf5-12","rousseau-gambit-4-exf5-13","rousseau-gambit-4-exf5-14","rousseau-gambit-4-exf5-15","rousseau-gambit-4-exf5-16","rousseau-gambit-4-exf5-17","rousseau-gambit-4-exf5-18","rousseau-gambit-4-exf5-19","rousseau-gambit-4-exf5-20","rousseau-gambit-4-exf5-21","rousseau-gambit-4-exf5-22","rousseau-gambit-4-exf5-23","rousseau-gambit-4-exf5-24","rousseau-gambit-4-exf5-25","rousseau-gambit-4-exf5-26","rousseau-gambit-4-exf5-27","rousseau-gambit-4-exf5-28","rousseau-gambit-4-exf5-29","rousseau-gambit-4-exf5-30","rousseau-gambit-4-exf5-31","rousseau-gambit-4-exf5-32","rousseau-gambit-4-exf5-33","rousseau-gambit-4-exf5-34","rousseau-gambit-4-exf5-35"],
        _module: "./lines/rousseau-gambit.js",
        _export: "rousseauGambitSub1Lines",
        lines: []
      },
      {
        id: "rousseau-gambit-4-d3",
        courseId: "rousseau-gambit",
        side: "black",
        title: "Rousseau Gambit – 4. d3 System",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 f5 4. d3 Bc5 (14 Variations)",
        category: "Black Gambits",
        description: "Complete repertoire coverage after 4. d3, building active piece play and precise tactical follow-ups.",
        previewFEN: "r1bqkbnr/pppp2pp/2n5/4pp2/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4",
        lineCount: 14,
        lineIds: ["rousseau-gambit-4-d3-01","rousseau-gambit-4-d3-02","rousseau-gambit-4-d3-03","rousseau-gambit-4-d3-04","rousseau-gambit-4-d3-05","rousseau-gambit-4-d3-06","rousseau-gambit-4-d3-07","rousseau-gambit-4-d3-08","rousseau-gambit-4-d3-09","rousseau-gambit-4-d3-10","rousseau-gambit-4-d3-11","rousseau-gambit-4-d3-12","rousseau-gambit-4-d3-13","rousseau-gambit-4-d3-14"],
        _module: "./lines/rousseau-gambit.js",
        _export: "rousseauGambitSub2Lines",
        lines: []
      },
      {
        id: "rousseau-gambit-sidelines",
        courseId: "rousseau-gambit",
        side: "black",
        title: "Rousseau Gambit – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bc4 f5 4. d4 (6 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Rousseau Gambit.",
        previewFEN: "r1bqkbnr/pppp2pp/2n5/4pp2/2BPP3/5N2/PPP2PPP/RNBQK2R b KQkq - 0 4",
        lineCount: 6,
        lineIds: ["rousseau-gambit-sidelines-01","rousseau-gambit-sidelines-02","rousseau-gambit-sidelines-03","rousseau-gambit-sidelines-04","rousseau-gambit-sidelines-05","rousseau-gambit-sidelines-06"],
        _module: "./lines/rousseau-gambit.js",
        _export: "rousseauGambitSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "albin-countergambit",
    title: "Albin Countergambit",
    subtitle: "1. d4 d5 2. c4 e5 (54 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "Sharp 2... e5 counter-gambit against the Queen's Gambit driving a disruptive d4 pawn wedge into White's camp.",
    previewFEN: "rnbqkbnr/ppp2ppp/8/3pp3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
    lineCount: 54,
    searchIndex: "albin countergambit 1. d4 d5 2. c4 e5 54 repertoire lines black gambits sharp 2... e5 counter-gambit against the queen's gambit driving a disruptive d4 pawn wedge into white's camp. albin countergambit 3. nc3 system 1. d4 d5 2. c4 e5 3. nc3 exd4 4. qxd4 nc6 29 variations main line complete repertoire coverage after 3. nc3 building active piece play and precise tactical follow-ups. gambit attack albin fork pin checkmate mate castle albin countergambit 3. dxe5 system 1. d4 d5 2. c4 e5 3. dxe5 d4 19 variations complete repertoire coverage after 3. dxe5 building active piece play and precise tactical follow-ups. albin countergambit sidelines deviations 1. d4 d5 2. c4 e5 3. cxd5 6 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the albin countergambit. snare 11...ba6 b3 nf6 12...bxe2 rxe1 bd3 13...nd3 bd2 5...d4 nb5 a6 10...nd4+ kg3 bxf1 7...nb4 nc2+ 9...bxf1 nh3 ba6 a3 rb1 nc2# mating 6...qe7 ng3 13...nc6 b4 ne5+ 6...rxd8 bb4+ nc2 bxc4 7...nd4 ke2 bxc4+ e3 qc2 nb4 nd2 ke3 8...bxc4+ ke1 ne4 b6 rd1 nd5 ncd5 king's lure f2 spear 9...qxd1 c5 qd4+ 7...bxd2+ qxd2 bg4 7...qe4 nf3 qxe3+ 4...nc6 10...ng4 qb3 g3 be6 3...d4 ne7 8...qxd1 qxa1 qf3 bxd2+ 9...nh6 o-o-o ng4 7...fxg1 n+ qh4+ h3 be2 qxh1 bd7 re1 3...qxd5 8...b5 qa5 fxe5 qb4 a5 2...e5",
    subCourses: [
      {
        id: "albin-countergambit-3-nc3",
        courseId: "albin-countergambit",
        side: "black",
        title: "Albin Countergambit – 3. Nc3 System",
        subtitle: "1. d4 d5 2. c4 e5 3. Nc3 exd4 4. Qxd4 Nc6 (29 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. Nc3, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/8/3pp3/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3",
        lineCount: 29,
        lineIds: ["albin-countergambit-3-nc3-01","albin-countergambit-3-nc3-02","albin-countergambit-3-nc3-03","albin-countergambit-3-nc3-04","albin-countergambit-3-nc3-05","albin-countergambit-3-nc3-06","albin-countergambit-3-nc3-07","albin-countergambit-3-nc3-08","albin-countergambit-3-nc3-09","albin-countergambit-3-nc3-10","albin-countergambit-3-nc3-11","albin-countergambit-3-nc3-12","albin-countergambit-3-nc3-13","albin-countergambit-3-nc3-14","albin-countergambit-3-nc3-15","albin-countergambit-3-nc3-16","albin-countergambit-3-nc3-17","albin-countergambit-3-nc3-18","albin-countergambit-3-nc3-19","albin-countergambit-3-nc3-20","albin-countergambit-3-nc3-21","albin-countergambit-3-nc3-22","albin-countergambit-3-nc3-23","albin-countergambit-3-nc3-24","albin-countergambit-3-nc3-25","albin-countergambit-3-nc3-26","albin-countergambit-3-nc3-27","albin-countergambit-3-nc3-28","albin-countergambit-3-nc3-29"],
        _module: "./lines/albin-countergambit.js",
        _export: "albinCountergambitSub1Lines",
        lines: []
      },
      {
        id: "albin-countergambit-3-dxe5",
        courseId: "albin-countergambit",
        side: "black",
        title: "Albin Countergambit – 3. dxe5 System",
        subtitle: "1. d4 d5 2. c4 e5 3. dxe5 d4 (19 Variations)",
        category: "Black Gambits",
        description: "Complete repertoire coverage after 3. dxe5, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkbnr/ppp2ppp/8/3pP3/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 19,
        lineIds: ["albin-countergambit-3-dxe5-01","albin-countergambit-3-dxe5-02","albin-countergambit-3-dxe5-03","albin-countergambit-3-dxe5-04","albin-countergambit-3-dxe5-05","albin-countergambit-3-dxe5-06","albin-countergambit-3-dxe5-07","albin-countergambit-3-dxe5-08","albin-countergambit-3-dxe5-09","albin-countergambit-3-dxe5-10","albin-countergambit-3-dxe5-11","albin-countergambit-3-dxe5-12","albin-countergambit-3-dxe5-13","albin-countergambit-3-dxe5-14","albin-countergambit-3-dxe5-15","albin-countergambit-3-dxe5-16","albin-countergambit-3-dxe5-17","albin-countergambit-3-dxe5-18","albin-countergambit-3-dxe5-19"],
        _module: "./lines/albin-countergambit.js",
        _export: "albinCountergambitSub2Lines",
        lines: []
      },
      {
        id: "albin-countergambit-sidelines",
        courseId: "albin-countergambit",
        side: "black",
        title: "Albin Countergambit – Sidelines & Deviations",
        subtitle: "1. d4 d5 2. c4 e5 3. cxd5 (6 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Albin Countergambit.",
        previewFEN: "rnbqkbnr/ppp2ppp/8/3Pp3/3P4/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
        lineCount: 6,
        lineIds: ["albin-countergambit-sidelines-01","albin-countergambit-sidelines-02","albin-countergambit-sidelines-03","albin-countergambit-sidelines-04","albin-countergambit-sidelines-05","albin-countergambit-sidelines-06"],
        _module: "./lines/albin-countergambit.js",
        _export: "albinCountergambitSub3Lines",
        lines: []
      }
    ]
  },
  {
    id: "englund-gambit",
    title: "Englund Gambit",
    subtitle: "1. d4 e5 2. dxe5 Nc6 (5 Repertoire Lines)",
    category: "Black Gambits",
    side: "black",
    description: "High-stakes 1. d4 e5 gambit fighting immediately for rapid piece activity and tactical queenside traps.",
    previewFEN: "r1bqkbnr/pppp1ppp/2n5/4P3/8/8/PPP1PPPP/RNBQKBNR w KQkq - 1 3",
    lineCount: 5,
    searchIndex: "englund gambit 1. d4 e5 2. dxe5 nc6 5 repertoire lines black gambits high-stakes 1. d4 e5 gambit fighting immediately for rapid piece activity and tactical queenside traps. englund gambit core repertoire 1. d4 e5 2. dxe5 nc6 5 variations focused core variations and tactical ideas in the englund gambit. checkmate mate gambit attack pin castle corner mating rook reaper f3 strike bishop snatch",
    subCourses: [
      {
        id: "englund-gambit-main",
        courseId: "englund-gambit",
        side: "black",
        title: "Englund Gambit – Core Repertoire",
        subtitle: "1. d4 e5 2. dxe5 Nc6 (5 Variations)",
        category: "Black Gambits",
        description: "Focused core variations and tactical ideas in the Englund Gambit.",
        previewFEN: "r1bqkbnr/pppp1ppp/2n5/4P3/8/8/PPP1PPPP/RNBQKBNR w KQkq - 1 3",
        lineCount: 5,
        lineIds: ["englund-gambit-main-01","englund-gambit-main-02","englund-gambit-main-03","englund-gambit-main-04","englund-gambit-main-05"],
        _module: "./lines/englund-gambit.js",
        _export: "englundGambitSub1Lines",
        lines: []
      }
    ]
  },
  {
    id: "counter-vienna",
    title: "Counter the Vienna",
    subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 d5 (81 Repertoire Lines)",
    category: "Black Defenses",
    side: "black",
    description: "Complete Black counter-system refuting the Vienna Gambit (3. f4) and Vienna Game with crisp ...d5 central breaks.",
    previewFEN: "rnbqkb1r/ppp2ppp/5n2/3pp3/4PP2/2N5/PPPP2PP/R1BQKBNR w KQkq - 0 4",
    lineCount: 81,
    searchIndex: "counter the vienna 1. e4 e5 2. nc3 nf6 3. f4 d5 81 repertoire lines black defenses complete black counter-system refuting the vienna gambit 3. f4 and vienna game with crisp ...d5 central breaks. counter the vienna 3. f4 system 1. e4 e5 2. nc3 nf6 3. f4 d5 61 variations main line complete repertoire coverage after 3. f4 building active piece play and precise tactical follow-ups. gambit castle attack vienna pin fork skewer trap counter the vienna sidelines deviations 1. e4 e5 2. nc3 nf6 3. nf3 20 variations sideline refutation practical weapons and refutations against secondary responses and early deviations in the counter the vienna. endgame scotch mate defense 5...f5 d3 nxc3 9...nc6 o-o bg4 10...o-o bc4 nc6 7...qe4+ kf2 qxh1 exf6 nxf6 3...d5 exf4 4...nxe4 d4 be7 6...bxc3 bxc3 qh4+ queen squeeze stinger rook snatch battery crush g2 ambush bf4 qb4+ 9...cxb4 nd2 qxd4 12...qxc6 h4 qe2 6...nc6 qh5 g6 7...qh4+ kd1 bxg4 4...nxd5 nxd5 qxd5 5...dxe4 7...dxe4 ne2 8...bf5 qf4 nxc2+ qf2 qxf2+ 5...bc5 nxe4 dxe4 bb5+ c6 8...bd5 bxc6+ bxc6 6...qh4+ ke2 bg4+ 7...c5 7...qd7 a6 6...nd4 nf6+ gxf6 qd1 nxe5 bb4 qe3 9...rb8 ke7 qa6 10...qd7 qa4 bxg2 qxc6 nd4 bc5 9...qh4+ o-o-o qc3 11...bc5+ kf1 qd2 10...qe4 c4 qxe2+ 11...a6 ba4 be2 9...h5 kg3 12...bxf3 bc5+ 5...d5 bxd5 bd3 bxf7+ kxf7 6...bxc6 bd2 qe7 4...nd4 nxd4 exd4 4...d5 exd5 3...nc6 bg5 5...qxd5 3...nxe4 qxg2 nd6 2...nf6 g3",
    subCourses: [
      {
        id: "counter-vienna-3-f4",
        courseId: "counter-vienna",
        side: "black",
        title: "Counter the Vienna – 3. f4 System",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. f4 d5 (61 Variations)",
        category: "Main Line",
        description: "Complete repertoire coverage after 3. f4, building active piece play and precise tactical follow-ups.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3",
        lineCount: 61,
        lineIds: ["counter-vienna-3-f4-01","counter-vienna-3-f4-02","counter-vienna-3-f4-03","counter-vienna-3-f4-04","counter-vienna-3-f4-05","counter-vienna-3-f4-06","counter-vienna-3-f4-07","counter-vienna-3-f4-08","counter-vienna-3-f4-09","counter-vienna-3-f4-10","counter-vienna-3-f4-11","counter-vienna-3-f4-12","counter-vienna-3-f4-13","counter-vienna-3-f4-14","counter-vienna-3-f4-15","counter-vienna-3-f4-16","counter-vienna-3-f4-17","counter-vienna-3-f4-18","counter-vienna-3-f4-19","counter-vienna-3-f4-20","counter-vienna-3-f4-21","counter-vienna-3-f4-22","counter-vienna-3-f4-23","counter-vienna-3-f4-24","counter-vienna-3-f4-25","counter-vienna-3-f4-26","counter-vienna-3-f4-27","counter-vienna-3-f4-28","counter-vienna-3-f4-29","counter-vienna-3-f4-30","counter-vienna-3-f4-31","counter-vienna-3-f4-32","counter-vienna-3-f4-33","counter-vienna-3-f4-34","counter-vienna-3-f4-35","counter-vienna-3-f4-36","counter-vienna-3-f4-37","counter-vienna-3-f4-38","counter-vienna-3-f4-39","counter-vienna-3-f4-40","counter-vienna-3-f4-41","counter-vienna-3-f4-42","counter-vienna-3-f4-43","counter-vienna-3-f4-44","counter-vienna-3-f4-45","counter-vienna-3-f4-46","counter-vienna-3-f4-47","counter-vienna-3-f4-48","counter-vienna-3-f4-49","counter-vienna-3-f4-50","counter-vienna-3-f4-51","counter-vienna-3-f4-52","counter-vienna-3-f4-53","counter-vienna-3-f4-54","counter-vienna-3-f4-55","counter-vienna-3-f4-56","counter-vienna-3-f4-57","counter-vienna-3-f4-58","counter-vienna-3-f4-59","counter-vienna-3-f4-60","counter-vienna-3-f4-61"],
        _module: "./lines/counter-vienna.js",
        _export: "counterViennaSub1Lines",
        lines: []
      },
      {
        id: "counter-vienna-sidelines",
        courseId: "counter-vienna",
        side: "black",
        title: "Counter the Vienna – Sidelines & Deviations",
        subtitle: "1. e4 e5 2. Nc3 Nf6 3. Nf3 (20 Variations)",
        category: "Sideline Refutation",
        description: "Practical weapons and refutations against secondary responses and early deviations in the Counter the Vienna.",
        previewFEN: "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 3 3",
        lineCount: 20,
        lineIds: ["counter-vienna-sidelines-01","counter-vienna-sidelines-02","counter-vienna-sidelines-03","counter-vienna-sidelines-04","counter-vienna-sidelines-05","counter-vienna-sidelines-06","counter-vienna-sidelines-07","counter-vienna-sidelines-08","counter-vienna-sidelines-09","counter-vienna-sidelines-10","counter-vienna-sidelines-11","counter-vienna-sidelines-12","counter-vienna-sidelines-13","counter-vienna-sidelines-14","counter-vienna-sidelines-15","counter-vienna-sidelines-16","counter-vienna-sidelines-17","counter-vienna-sidelines-18","counter-vienna-sidelines-19","counter-vienna-sidelines-20"],
        _module: "./lines/counter-vienna.js",
        _export: "counterViennaSub2Lines",
        lines: []
      }
    ]
  },
  {
    id: "counter-london",
    title: "Counter the London",
    subtitle: "1. d4 d5 2. Bf4 c5 (5 Repertoire Lines)",
    category: "Black vs 1. d4",
    side: "black",
    description: "Active Black weapon engineered to disrupt the London System's dark-square setup and seize the initiative.",
    previewFEN: "rnbqkbnr/pp2pppp/8/2pp4/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq - 0 3",
    lineCount: 5,
    searchIndex: "counter the london 1. d4 d5 2. bf4 c5 5 repertoire lines black vs 1. d4 active black weapon engineered to disrupt the london system's dark-square setup and seize the initiative. counter the london core repertoire 1. d4 nf6 2. bf4 c5 3. e3 qb6 4. b3 g6 5 variations focused core variations and tactical ideas in the counter the london. mate pin fianchetto castle attack blunder 9...nd5 nc4 qd8 rc1 nxf4 6...o-o bd3 d6 nbd2 nd5 4...g6 c3 bg7",
    subCourses: [
      {
        id: "counter-london-main",
        courseId: "counter-london",
        side: "black",
        title: "Counter the London – Core Repertoire",
        subtitle: "1. d4 Nf6 2. Bf4 c5 3. e3 Qb6 4. b3 g6 (5 Variations)",
        category: "Black vs 1. d4",
        description: "Focused core variations and tactical ideas in the Counter the London.",
        previewFEN: "rnb1kb1r/pp1ppp1p/1q3np1/2p5/3P1B2/1P2P3/P1P2PPP/RN1QKBNR w KQkq - 0 5",
        lineCount: 5,
        lineIds: ["counter-london-main-01","counter-london-main-02","counter-london-main-03","counter-london-main-04","counter-london-main-05"],
        _module: "./lines/counter-london.js",
        _export: "counterLondonSub1Lines",
        lines: []
      }
    ]
  }
];

// Fast O(1) lookup maps for course and sub-course resolution
const COURSE_BY_ID = new Map();
const SUBCOURSE_BY_ID = new Map();

// Ensure all subcourses explicitly inherit side property from parent course
COURSES.forEach(course => {
  COURSE_BY_ID.set(course.id, course);
  if (course.subCourses && Array.isArray(course.subCourses)) {
    course.subCourses.forEach(sub => {
      if (!sub.side && course.side) {
        sub.side = course.side;
      }
      SUBCOURSE_BY_ID.set(sub.id, sub);
    });
  }
});

let cachedAllLineRefs = null;

/**
 * Hydrates a single sub-course's full line objects on demand.
 * Resolves immediately if lines are already loaded.
 * @param {Object} subCourse
 * @returns {Promise<Array<Object>>}
 */
export async function ensureSubCourseLoaded(subCourse) {
  if (!subCourse) return [];
  if (Array.isArray(subCourse.lines) && subCourse.lines.length > 0) {
    return subCourse.lines;
  }
  if (!subCourse._module || !subCourse._export) {
    return subCourse.lines || [];
  }
  const mod = await loadLineModule(subCourse._module);
  const loadedLines = mod && Array.isArray(mod[subCourse._export]) ? mod[subCourse._export] : [];
  subCourse.lines = loadedLines;
  cachedAllLineRefs = null;
  return loadedLines;
}

/**
 * Hydrates all sub-courses belonging to a parent course in parallel.
 * Ideal for prefetching on card hover or when opening the Sub-Course Hub.
 * @param {Object} course
 * @returns {Promise<Object>}
 */
export async function ensureCourseLoaded(course) {
  if (!course || !Array.isArray(course.subCourses)) return course;
  await Promise.all(course.subCourses.map(sub => ensureSubCourseLoaded(sub)));
  return course;
}

/**
 * Silently prefetches a course's line modules in the background without blocking UI.
 * @param {Object} course
 */
export function prefetchCourse(course) {
  if (!course || !Array.isArray(course.subCourses)) return;
  const uniquePaths = new Set(
    course.subCourses
      .filter(s => s && (!s.lines || s.lines.length === 0) && s._module)
      .map(s => s._module)
  );
  uniquePaths.forEach((modPath) => {
    loadLineModule(modPath).catch(() => {});
  });
}

/**
 * Returns a cached flat array of all repertoire line references across all courses.
 * Uses hydrated line objects when loaded, and lightweight { id, courseId, subCourseId, side }
 * descriptors before a module is fetched so progress metrics stay 100% accurate at 0ms startup.
 */
export function getAllLines() {
  if (cachedAllLineRefs) {
    return cachedAllLineRefs;
  }
  const lines = [];
  COURSES.forEach(course => {
    if (course.subCourses && course.subCourses.length > 0) {
      course.subCourses.forEach(sub => {
        if (sub.lines && sub.lines.length > 0) {
          for (let i = 0; i < sub.lines.length; i++) {
            lines.push(sub.lines[i]);
          }
        } else if (sub.lineIds && sub.lineIds.length > 0) {
          for (let i = 0; i < sub.lineIds.length; i++) {
            lines.push({
              id: sub.lineIds[i],
              courseId: course.id,
              subCourseId: sub.id,
              side: sub.side || course.side || 'white'
            });
          }
        }
      });
    } else if (course.lines && Array.isArray(course.lines)) {
      for (let i = 0; i < course.lines.length; i++) {
        lines.push(course.lines[i]);
      }
    }
  });
  cachedAllLineRefs = lines;
  return lines;
}

/**
 * Finds a main course by its unique ID in O(1).
 */
export function getCourseById(courseId) {
  return COURSE_BY_ID.get(courseId) || null;
}

/**
 * Finds a sub-course by its unique ID across all registered courses in O(1).
 */
export function getSubCourseById(subCourseId) {
  return SUBCOURSE_BY_ID.get(subCourseId) || null;
}
