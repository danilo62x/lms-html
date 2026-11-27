/* ===== Course data (mock) — mirrors React src/data/* =====
   Builds ~12 courses with deterministic curriculum (modules -> lessons), quizzes,
   ~6 categories, 5 instructors, achievements, plus locale-aware format helpers
   and catalog filter/sort. Exposed as window.Data. */
(function (global) {
  // Curated Unsplash sets por tema (IDs verificados). Capas de cursos mostram
  // ensino online, estudo, laptop+livros; instrutores mostram pessoas reais.
  const IMG = {
    education: ['1580582932707-520aed937b7b', '1503676260728-1c00da094a0b', '1497633762265-9d179a990aa6', '1588072432836-e10032774350', '1509062522246-3755977927d7', '1546410531-bb4caa6b424d', '1456513080510-7bf3a84b82f8', '1434030216411-0b793f4b4173', '1516979187457-637abb4f9353', '1610484826967-09c5720778c7', '1501504905252-473c47e087f8', '1606761568499-6d2451b23c66'],
    people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
  };
  function imgHash(s) { s = String(s); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function unsplash(id, w, h) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
  }

  // ---- Cover + sample video --------------------------------------------------
  function courseCover(slug, w, h) {
    w = w || 640;
    h = h || 400;
    return unsplash(IMG.education[imgHash('lms-' + slug) % IMG.education.length], w, h);
  }
  const SAMPLE_VIDEO =
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  // ---- Categories ------------------------------------------------------------
  const categories = [
    { id: 1, slug: 'desenvolvimento', key: 'dev', icon: 'package', color: 'brand' },
    { id: 2, slug: 'design', key: 'design', icon: 'palette', color: 'success' },
    { id: 3, slug: 'negocios', key: 'business', icon: 'trending-up', color: 'warning' },
    { id: 4, slug: 'marketing', key: 'marketing', icon: 'globe', color: 'error' },
    { id: 5, slug: 'dados', key: 'data', icon: 'chart', color: 'brand' },
    { id: 6, slug: 'fotografia', key: 'photo', icon: 'eye', color: 'success' },
  ];
  function getCategory(slug) {
    return categories.find((c) => c.slug === slug);
  }

  // ---- Instructors -----------------------------------------------------------
  const instructors = [
    { id: 1, slug: 'ana-martins', name: 'Ana Martins', key: 'ana', avatar: 'https://i.pravatar.cc/240?img=47', rating: 4.8, students: 38200, courses: 6 },
    { id: 2, slug: 'rafael-souza', name: 'Rafael Souza', key: 'rafael', avatar: 'https://i.pravatar.cc/240?img=12', rating: 4.7, students: 51400, courses: 9 },
    { id: 3, slug: 'beatriz-lima', name: 'Beatriz Lima', key: 'bea', avatar: 'https://i.pravatar.cc/240?img=32', rating: 4.9, students: 27600, courses: 4 },
    { id: 4, slug: 'carlos-nunes', name: 'Carlos Nunes', key: 'carlos', avatar: 'https://i.pravatar.cc/240?img=68', rating: 4.6, students: 19800, courses: 5 },
    { id: 5, slug: 'juliana-reis', name: 'Juliana Reis', key: 'juliana', avatar: 'https://i.pravatar.cc/240?img=45', rating: 4.8, students: 33100, courses: 7 },
  ];
  function getInstructor(id) {
    return instructors.find((i) => i.id === id);
  }
  function getInstructorBySlug(slug) {
    return instructors.find((i) => i.slug === slug);
  }

  // ---- Reviews ---------------------------------------------------------------
  const reviewPool = [
    { author: 'Marina S.', rating: 5, date: '2026-04-18', comment: 'Conteúdo muito bem estruturado e didático. Aprendi muito mais do que esperava!' },
    { author: 'Pedro H.', rating: 5, date: '2026-04-02', comment: 'O instrutor explica de forma clara e os exercícios são ótimos para fixar.' },
    { author: 'Larissa M.', rating: 4, date: '2026-03-21', comment: 'Excelente curso, só senti falta de mais exemplos práticos no final.' },
    { author: 'Thiago R.', rating: 5, date: '2026-03-08', comment: 'Vale cada minuto. Já estou aplicando no meu trabalho.' },
    { author: 'Camila F.', rating: 4, date: '2026-02-27', comment: 'Bom ritmo e materiais de apoio úteis. Recomendo!' },
  ];
  function reviews(rating) {
    return reviewPool.map((r, i) => ({ ...r, rating: i === 0 ? Math.round(rating) : r.rating }));
  }

  // ---- Seeds -----------------------------------------------------------------
  const seeds = [
    { id: 1, slug: 'react-do-zero-ao-avancado', title: 'React do Zero ao Avançado', subtitle: 'Componentes, hooks, rotas e estado em projetos reais', category: 'desenvolvimento', level: 'intermediate', instructorId: 2, price: 0, rating: 4.8, reviewsCount: 1240, students: 18420, hours: 22.5, flags: { featured: true, bestseller: true }, updatedAt: '2026-05-10' },
    { id: 2, slug: 'typescript-na-pratica', title: 'TypeScript na Prática', subtitle: 'Tipagem estática para apps escaláveis e seguros', category: 'desenvolvimento', level: 'intermediate', instructorId: 2, price: 149.9, priceOld: 299.9, rating: 4.7, reviewsCount: 642, students: 9120, hours: 14, flags: { bestseller: true }, updatedAt: '2026-04-22' },
    { id: 3, slug: 'ui-ux-design-essencial', title: 'UI/UX Design Essencial', subtitle: 'Do wireframe ao protótipo de alta fidelidade', category: 'design', level: 'beginner', instructorId: 3, price: 199.9, priceOld: 349.9, rating: 4.9, reviewsCount: 980, students: 14300, hours: 18, flags: { featured: true }, updatedAt: '2026-05-02' },
    { id: 4, slug: 'figma-completo', title: 'Figma Completo', subtitle: 'Design de interfaces, componentes e auto-layout', category: 'design', level: 'beginner', instructorId: 3, price: 0, rating: 4.6, reviewsCount: 521, students: 11200, hours: 9.5, flags: { isNew: true }, updatedAt: '2026-05-18' },
    { id: 5, slug: 'gestao-de-produtos', title: 'Gestão de Produtos Digitais', subtitle: 'Discovery, roadmap e métricas para Product Managers', category: 'negocios', level: 'intermediate', instructorId: 1, price: 249.9, priceOld: 399.9, rating: 4.7, reviewsCount: 388, students: 6400, hours: 16, flags: { featured: true }, updatedAt: '2026-03-30' },
    { id: 6, slug: 'empreendedorismo-digital', title: 'Empreendedorismo Digital', subtitle: 'Valide, lance e escale seu negócio online', category: 'negocios', level: 'beginner', instructorId: 1, price: 129.9, rating: 4.5, reviewsCount: 276, students: 8800, hours: 11, updatedAt: '2026-02-15' },
    { id: 7, slug: 'marketing-digital-360', title: 'Marketing Digital 360°', subtitle: 'SEO, tráfego pago, conteúdo e funil de vendas', category: 'marketing', level: 'beginner', instructorId: 5, price: 179.9, priceOld: 279.9, rating: 4.6, reviewsCount: 712, students: 15600, hours: 20, flags: { bestseller: true }, updatedAt: '2026-04-09' },
    { id: 8, slug: 'copywriting-que-vende', title: 'Copywriting que Vende', subtitle: 'Escreva textos persuasivos que convertem', category: 'marketing', level: 'intermediate', instructorId: 5, price: 99.9, rating: 4.8, reviewsCount: 334, students: 5200, hours: 7.5, flags: { isNew: true }, updatedAt: '2026-05-20' },
    { id: 9, slug: 'python-para-dados', title: 'Python para Análise de Dados', subtitle: 'Pandas, NumPy e visualização do básico ao avançado', category: 'dados', level: 'beginner', instructorId: 4, price: 0, rating: 4.7, reviewsCount: 1430, students: 21000, hours: 24, flags: { featured: true, bestseller: true }, updatedAt: '2026-05-12' },
    { id: 10, slug: 'machine-learning-aplicado', title: 'Machine Learning Aplicado', subtitle: 'Modelos preditivos com scikit-learn na prática', category: 'dados', level: 'advanced', instructorId: 4, price: 299.9, priceOld: 499.9, rating: 4.8, reviewsCount: 564, students: 7300, hours: 28, updatedAt: '2026-04-01' },
    { id: 11, slug: 'fotografia-para-iniciantes', title: 'Fotografia para Iniciantes', subtitle: 'Domine luz, composição e sua câmera', category: 'fotografia', level: 'beginner', instructorId: 3, price: 89.9, priceOld: 159.9, rating: 4.6, reviewsCount: 198, students: 4100, hours: 8, updatedAt: '2026-03-12' },
    { id: 12, slug: 'edicao-de-fotos-lightroom', title: 'Edição de Fotos no Lightroom', subtitle: 'Revelação, presets e fluxo de trabalho profissional', category: 'fotografia', level: 'intermediate', instructorId: 3, price: 119.9, rating: 4.7, reviewsCount: 142, students: 3300, hours: 6.5, flags: { isNew: true }, updatedAt: '2026-05-22' },
  ];

  const LEARN_POOL = [
    'Construir projetos do zero com boas práticas do mercado',
    'Dominar os conceitos fundamentais e aplicá-los na prática',
    'Estruturar e organizar seu fluxo de trabalho profissional',
    'Resolver problemas reais com confiança e autonomia',
    'Criar um portfólio que se destaca no mercado',
    'Otimizar resultados com técnicas avançadas',
  ];
  const REQ_POOL = [
    'Um computador com acesso à internet',
    'Vontade de aprender e praticar',
    'Conhecimentos básicos da área (recomendado)',
  ];
  const MODULE_TITLES = ['Introdução', 'Fundamentos', 'Mão na massa', 'Tópicos avançados', 'Projeto final'];

  function buildModules(slug, courseId) {
    const moduleCount = 3 + (courseId % 3); // 3..5
    const modules = [];
    let lessonCounter = 0;
    for (let m = 0; m < moduleCount; m++) {
      const lessonCount = 3 + ((courseId + m) % 3); // 3..5
      const lessons = [];
      for (let l = 0; l < lessonCount; l++) {
        lessonCounter++;
        const isQuiz = l === lessonCount - 1 && m > 0 && m % 2 === 0;
        const type = isQuiz ? 'quiz' : l % 4 === 2 ? 'text' : 'video';
        const lesson = {
          id: `${slug}-l${lessonCounter}`,
          title:
            type === 'quiz'
              ? `Quiz do módulo ${m + 1}`
              : type === 'text'
                ? `Leitura: tópico ${m + 1}.${l + 1}`
                : `Aula ${m + 1}.${l + 1}`,
          duration: type === 'quiz' ? 10 : type === 'text' ? 6 : 8 + ((lessonCounter * 3) % 14),
          type: type,
          preview: m === 0 && l < 2,
        };
        if (type === 'quiz') lesson.quizId = `${slug}-quiz-${m + 1}`;
        lessons.push(lesson);
      }
      modules.push({ id: `${slug}-m${m + 1}`, title: MODULE_TITLES[m] || `Módulo ${m + 1}`, lessons });
    }
    return modules;
  }

  const courses = seeds.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    subtitle: s.subtitle,
    description:
      `Neste curso você vai aprender ${s.title.toLowerCase()} de forma prática e progressiva. ` +
      'Cada módulo combina teoria objetiva com exercícios e projetos para fixar o aprendizado. ' +
      'Ao final, você terá construído um portfólio real e estará pronto para os desafios do mercado.',
    category: s.category,
    level: s.level,
    instructorId: s.instructorId,
    price: s.price,
    priceOld: s.priceOld,
    rating: s.rating,
    reviewsCount: s.reviewsCount,
    students: s.students,
    hours: s.hours,
    language: 'pt-BR',
    updatedAt: s.updatedAt,
    featured: s.flags && s.flags.featured,
    bestseller: s.flags && s.flags.bestseller,
    isNew: s.flags && s.flags.isNew,
    whatYouLearn: LEARN_POOL.slice(0, 4 + (s.id % 3)),
    requirements: REQ_POOL.slice(0, 2 + (s.id % 2)),
    modules: buildModules(s.slug, s.id),
    reviews: reviews(s.rating),
  }));

  function getCourse(slug) {
    return courses.find((c) => c.slug === slug);
  }
  function getCourseById(id) {
    return courses.find((c) => c.id === id);
  }
  function flatLessons(course) {
    const out = [];
    course.modules.forEach((m) => m.lessons.forEach((l) => out.push({ ...l, moduleId: m.id, moduleTitle: m.title })));
    return out;
  }
  function totalLessons(course) {
    return course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  }

  // ---- Quizzes ---------------------------------------------------------------
  const QUESTION_BANK = [
    { prompt: 'Qual é a melhor prática ao iniciar um novo projeto?', options: ['Pular o planejamento', 'Definir objetivos claros', 'Ignorar a documentação', 'Codar sem versionamento'], answer: 1, explanation: 'Definir objetivos claros orienta todas as decisões seguintes.' },
    { prompt: 'O que torna um conteúdo mais fácil de manter?', options: ['Código duplicado', 'Componentização e reuso', 'Variáveis globais', 'Nomes genéricos'], answer: 1, explanation: 'Componentizar e reaproveitar reduz a complexidade e os bugs.' },
    { prompt: 'Como medir o sucesso do que foi entregue?', options: ['Pela quantidade de linhas', 'Por métricas e feedback', 'Pelo tempo gasto', 'Não é possível medir'], answer: 1, explanation: 'Métricas e feedback dos usuários mostram o impacto real.' },
    { prompt: 'Qual abordagem ajuda no aprendizado contínuo?', options: ['Evitar praticar', 'Repetir sem refletir', 'Praticar e revisar', 'Decorar tudo'], answer: 2, explanation: 'Prática deliberada com revisão consolida o conhecimento.' },
    { prompt: 'Por que testar é importante?', options: ['Para gastar tempo', 'Para garantir qualidade', 'Não é importante', 'Só em produção'], answer: 1, explanation: 'Testes evitam regressões e dão segurança para evoluir.' },
  ];

  const quizzes = [];
  courses.forEach((course) => {
    course.modules
      .reduce((acc, m) => acc.concat(m.lessons), [])
      .filter((l) => l.type === 'quiz' && l.quizId)
      .forEach((l, idx) => {
        quizzes.push({
          id: l.quizId,
          courseSlug: course.slug,
          title: l.title,
          passScore: 60,
          questions: QUESTION_BANK.map((q, i) => ({
            id: `${l.quizId}-q${i + 1}`,
            prompt: q.prompt,
            options: q.options.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
            answer: String.fromCharCode(97 + q.answer),
            explanation: q.explanation,
          })).slice(0, 4 + ((course.id + idx) % 2)),
        });
      });
  });
  function getQuiz(id) {
    return quizzes.find((q) => q.id === id);
  }

  // ---- Achievements ----------------------------------------------------------
  const ACHIEVEMENTS = [
    { id: 'firstCourse', key: 'firstCourse', icon: 'rocket', unlocked: (s) => s.enrolledCount >= 1 },
    { id: 'fastLearner', key: 'fastLearner', icon: 'zap', unlocked: (s) => s.completedLessons >= 5 },
    { id: 'weekStreak', key: 'weekStreak', icon: 'trending-up', unlocked: (s) => s.completedLessons >= 10 },
    { id: 'firstCertificate', key: 'firstCertificate', icon: 'shield-check', unlocked: (s) => s.completedCourses >= 1 },
    { id: 'quizMaster', key: 'quizMaster', icon: 'star', unlocked: (s) => s.hasPerfectQuiz },
  ];

  // ---- Format helpers --------------------------------------------------------
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };
  function cfg(lang) {
    return LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
  }
  function formatPrice(value, lang) {
    return new Intl.NumberFormat(cfg(lang).locale, { style: 'currency', currency: cfg(lang).currency }).format(value);
  }
  function formatCompact(value, lang) {
    return new Intl.NumberFormat(cfg(lang).locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }
  function formatNumber(value, lang) {
    return new Intl.NumberFormat(cfg(lang).locale).format(value);
  }
  function discountPercent(price, priceOld) {
    if (!priceOld || priceOld <= price) return 0;
    return Math.round(((priceOld - price) / priceOld) * 100);
  }
  function formatDuration(minutes) {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h && m) return `${h}h ${m}m`;
    if (h) return `${h}h`;
    return `${m}m`;
  }
  function formatHours(hours, lang) {
    return `${new Intl.NumberFormat(cfg(lang).locale, { maximumFractionDigits: 1 }).format(hours)}h`;
  }
  function fromNow(iso, lang) {
    const date = new Date(iso);
    const diff = (date.getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat(cfg(lang).locale, { numeric: 'auto' });
    const abs = Math.abs(diff);
    if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
    if (abs < 2592000) return rtf.format(Math.round(diff / 86400), 'day');
    if (abs < 31536000) return rtf.format(Math.round(diff / 2592000), 'month');
    return rtf.format(Math.round(diff / 31536000), 'year');
  }
  function formatDate(iso, lang) {
    return new Intl.DateTimeFormat(cfg(lang).locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  // ---- Catalog filter / sort -------------------------------------------------
  function searchCourses(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => {
      const instructor = getInstructor(c.instructorId);
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (instructor ? instructor.name.toLowerCase().includes(q) : false)
      );
    });
  }
  function filterCourses(list, f) {
    f = f || {};
    let out = list;
    if (f.query) out = searchCourses(out, f.query);
    if (f.category) out = out.filter((c) => c.category === f.category);
    if (f.levels && f.levels.length) out = out.filter((c) => f.levels.includes(c.level));
    if (f.pricing && f.pricing.length) {
      out = out.filter((c) => {
        const isFree = c.price === 0;
        return (f.pricing.includes('free') && isFree) || (f.pricing.includes('paid') && !isFree);
      });
    }
    if (f.minRating != null) out = out.filter((c) => c.rating >= f.minRating);
    if (f.maxHours != null) out = out.filter((c) => c.hours <= f.maxHours);
    return out;
  }
  function sortCourses(list, sort) {
    const out = list.slice();
    switch (sort) {
      case 'popular':
        return out.sort((a, b) => b.students - a.students);
      case 'newest':
        return out.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
      case 'rating':
        return out.sort((a, b) => b.rating - a.rating);
      case 'price-asc':
        return out.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return out.sort((a, b) => b.price - a.price);
      case 'relevance':
      default:
        return out.sort(
          (a, b) => Number(!!b.bestseller) - Number(!!a.bestseller) || b.rating - a.rating || b.students - a.students
        );
    }
  }

  global.Data = {
    courseCover,
    SAMPLE_VIDEO,
    categories,
    getCategory,
    instructors,
    getInstructor,
    getInstructorBySlug,
    courses,
    getCourse,
    getCourseById,
    flatLessons,
    totalLessons,
    quizzes,
    getQuiz,
    ACHIEVEMENTS,
    formatPrice,
    formatCompact,
    formatNumber,
    discountPercent,
    formatDuration,
    formatHours,
    fromNow,
    formatDate,
    searchCourses,
    filterCourses,
    sortCourses,
  };
})(window);
