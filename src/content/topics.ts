import type { Topic, TopicId } from "./types";

/**
 * Темы курса в порядке изучения. Порядок тем определяет сквозную нумерацию
 * вопросов. id подтем используются как якоря в конспекте и как поле `sub`
 * у вопросов.
 */
export const topics: Topic[] = [
  {
    id: "chemistry",
    title: "Химический состав клетки",
    short: "Химия клетки",
    description: "Элементы и ионы, вода, углеводы и липиды.",
    subtopics: [
      { id: "elements", title: "Элементы и неорганические вещества" },
      { id: "water", title: "Вода" },
      { id: "carbohydrates", title: "Углеводы" },
      { id: "lipids", title: "Липиды" },
    ],
  },
  {
    id: "proteins",
    title: "Белки и ферменты",
    short: "Белки",
    description: "Аминокислоты, пептидная связь, структуры и функции белков, ферменты.",
    subtopics: [
      { id: "amino-acids", title: "Аминокислоты и пептидная связь" },
      { id: "structure", title: "Структура и свойства белков" },
      { id: "functions", title: "Функции белков" },
      { id: "enzymes", title: "Ферменты" },
    ],
  },
  {
    id: "nucleic",
    title: "Нуклеиновые кислоты и АТФ",
    short: "ДНК, РНК, АТФ",
    description: "Нуклеотиды, ДНК и правило Чаргаффа, репликация, РНК, АТФ.",
    subtopics: [
      { id: "nucleotides", title: "Нуклеотиды" },
      { id: "dna", title: "ДНК: строение и расчёты" },
      { id: "replication", title: "Репликация ДНК" },
      { id: "rna", title: "РНК" },
      { id: "atp", title: "АТФ" },
    ],
  },
  {
    id: "cell",
    title: "Строение клетки и мембранный транспорт",
    short: "Клетка",
    description: "Клеточная теория, прокариоты и эукариоты, органоиды, мембрана и транспорт веществ.",
    subtopics: [
      { id: "cell-theory", title: "Клеточная теория" },
      { id: "prokaryotes", title: "Прокариоты и эукариоты" },
      { id: "organelles", title: "Органоиды клетки" },
      { id: "membrane", title: "Строение мембраны" },
      { id: "transport", title: "Транспорт веществ через мембрану" },
    ],
  },
  {
    id: "energy",
    title: "Энергетический обмен",
    short: "Энергетический обмен",
    description: "Пластический и энергетический обмен, гликолиз, клеточное дыхание, брожение.",
    subtopics: [
      { id: "metabolism", title: "Обмен веществ" },
      { id: "stages", title: "Этапы энергетического обмена" },
      { id: "aerobic", title: "Кислородный этап: цикл Кребса и ЭТЦ" },
      { id: "fermentation", title: "Брожение и анаэробы" },
    ],
  },
  {
    id: "photosynthesis",
    title: "Фотосинтез",
    short: "Фотосинтез",
    description: "Хлоропласт и пигменты, световая и темновая фазы, C₄ и CAM, лимитирующие факторы.",
    subtopics: [
      { id: "chloroplast", title: "Хлоропласт и пигменты" },
      { id: "light", title: "Световая фаза" },
      { id: "dark", title: "Темновая фаза (цикл Кальвина)" },
      { id: "c4-cam", title: "C₃-, C₄- и CAM-растения" },
      { id: "factors", title: "Факторы фотосинтеза" },
    ],
  },
  {
    id: "protein-synthesis",
    title: "Биосинтез белка",
    short: "Биосинтез белка",
    description: "Генетический код, транскрипция, трансляция, расчётные задачи.",
    subtopics: [
      { id: "code", title: "Генетический код" },
      { id: "transcription", title: "Транскрипция" },
      { id: "translation", title: "Трансляция" },
      { id: "calculations", title: "Задачи на биосинтез белка" },
    ],
  },
  {
    id: "cell-division",
    title: "Клеточный цикл, митоз и мейоз",
    short: "Деление клетки",
    description: "Интерфаза, фазы митоза и мейоза, наборы хромосом, нерасхождение.",
    subtopics: [
      { id: "cycle", title: "Клеточный цикл" },
      { id: "mitosis", title: "Митоз" },
      { id: "meiosis", title: "Мейоз" },
      { id: "ploidy", title: "Наборы хромосом" },
      { id: "errors", title: "Нарушения деления" },
    ],
  },
  {
    id: "reproduction",
    title: "Размножение и индивидуальное развитие",
    short: "Размножение",
    description: "Формы размножения, гаметогенез, половая система, оплодотворение, эмбриогенез.",
    subtopics: [
      { id: "modes", title: "Формы размножения" },
      { id: "gametogenesis", title: "Гаметогенез" },
      { id: "human-reproduction", title: "Половая система человека" },
      { id: "fertilization", title: "Оплодотворение" },
      { id: "embryogenesis", title: "Эмбриональное развитие" },
      { id: "postembryonic", title: "Стволовые клетки и старение" },
    ],
  },
  {
    id: "genetics",
    title: "Закономерности наследования",
    short: "Генетика",
    description: "Законы Менделя, гаметы и вероятности, группы крови, сцепление с полом, χ².",
    subtopics: [
      { id: "basics", title: "Основные понятия" },
      { id: "mono", title: "Моногибридное скрещивание" },
      { id: "di", title: "Ди- и полигибридное скрещивание" },
      { id: "blood-groups", title: "Группы крови" },
      { id: "sex-linked", title: "Наследование, сцепленное с полом" },
      { id: "stats", title: "Метод χ²" },
      { id: "methods", title: "Методы генетики человека" },
    ],
  },
  {
    id: "variation",
    title: "Изменчивость и мутации",
    short: "Изменчивость",
    description: "Модификационная и наследственная изменчивость, типы мутаций, наследственные болезни.",
    subtopics: [
      { id: "variability", title: "Виды изменчивости" },
      { id: "mutations", title: "Мутации" },
      { id: "diseases", title: "Наследственные заболевания" },
      { id: "mutation-rate", title: "Частота мутаций и репарация" },
    ],
  },
  {
    id: "biotech",
    title: "Биотехнология и генная инженерия",
    short: "Биотехнология",
    description: "Клонирование генов, рестриктазы и плазмиды, ПЦР, ГМО.",
    subtopics: [
      { id: "cloning", title: "Клонирование генов" },
      { id: "pcr", title: "ПЦР" },
      { id: "gmo", title: "ГМО и применение" },
    ],
  },
  {
    id: "nervous",
    title: "Нервная система и органы чувств",
    short: "Нервная система",
    description: "Нейрон и нервный импульс, отделы и доли мозга, рецепторы.",
    subtopics: [
      { id: "neuron", title: "Нейрон и нервный импульс" },
      { id: "brain", title: "Головной мозг" },
      { id: "receptors", title: "Рецепторы и органы чувств" },
    ],
  },
  {
    id: "circulation",
    title: "Кровь, кровообращение и дыхание",
    short: "Кровообращение",
    description: "Кровь и иммунитет, сердце, круги кровообращения, газообмен.",
    subtopics: [
      { id: "blood", title: "Кровь и иммунитет" },
      { id: "heart", title: "Сердце" },
      { id: "circuits", title: "Круги кровообращения" },
      { id: "respiration", title: "Дыхание и газообмен" },
    ],
  },
  {
    id: "homeostasis",
    title: "Выделение и гормональная регуляция",
    short: "Выделение и гормоны",
    description: "Органы выделения, азотистые отходы, гормоны и обратная связь.",
    subtopics: [
      { id: "excretion", title: "Выделение" },
      { id: "hormones", title: "Гормоны" },
      { id: "regulation", title: "Гомеостаз и обратная связь" },
    ],
  },
  {
    id: "plants",
    title: "Физиология растений",
    short: "Растения",
    description: "Водный потенциал, ксилема и флоэма, пути воды в корне, фитогормоны.",
    subtopics: [
      { id: "water-transport", title: "Вода в растении" },
      { id: "phloem", title: "Флоэма и транспорт органических веществ" },
      { id: "plant-hormones", title: "Гормоны растений" },
    ],
  },
  {
    id: "evolution",
    title: "Эволюция",
    short: "Эволюция",
    description: "Эволюционные идеи, отбор, дрейф генов, доказательства, пути эволюции, кладограммы.",
    subtopics: [
      { id: "ideas", title: "История эволюционных идей" },
      { id: "selection", title: "Естественный отбор" },
      { id: "population-genetics", title: "Микроэволюция" },
      { id: "evidence", title: "Доказательства эволюции" },
      { id: "macro", title: "Пути эволюции" },
      { id: "phylogeny", title: "Кладограммы" },
      { id: "history-of-life", title: "История жизни на Земле" },
    ],
  },
  {
    id: "ecology",
    title: "Экосистемы и популяции",
    short: "Экология",
    description: "Компоненты экосистемы, трофические уровни и пирамиды, популяции, круговорот, сукцессия.",
    subtopics: [
      { id: "ecosystem", title: "Экосистема и её компоненты" },
      { id: "trophic", title: "Трофические уровни и пирамиды" },
      { id: "population", title: "Популяции" },
      { id: "niche", title: "Ниша и взаимоотношения организмов" },
      { id: "cycles", title: "Круговорот веществ" },
      { id: "succession", title: "Сукцессия" },
      { id: "biosphere", title: "Биосфера и уровни организации" },
    ],
  },
  {
    id: "conservation",
    title: "Охрана природы и экология Казахстана",
    short: "Охрана природы",
    description: "Глобальные экологические проблемы, загрязнение, экологические кризисы, охрана природы в Казахстане.",
    subtopics: [
      { id: "global", title: "Глобальные экологические проблемы" },
      { id: "pollution", title: "Загрязнение среды" },
      { id: "crisis", title: "Экологические кризисы" },
      { id: "kazakhstan", title: "Экологические проблемы Казахстана" },
      { id: "protected", title: "Охрана природы в Казахстане" },
    ],
  },
];

export const topicById = new Map<TopicId, Topic>(topics.map((t) => [t.id, t]));

export function getTopic(id: string): Topic | undefined {
  return topicById.get(id as TopicId);
}

export function topicIndex(id: TopicId): number {
  return topics.findIndex((t) => t.id === id);
}
