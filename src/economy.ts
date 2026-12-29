export type Attribute = "strength" | "agility" | "intellect";
export type Item = {id:string;name:string;icon:string;category:"weapon"|"magic"|"defense"|"mobility"|"recovery"|"special"|"component"|"consumable";price:number;description:string;hp?:number;damage?:number;armor?:number;magic?:number;move?:number;attackSpeed?:number;crit?:number;lifesteal?:number;regen?:number;active?:string};
export const ITEMS:Item[]=[
{id:"iron-edge",name:"Залізний клинок",icon:"⚔️",category:"component",price:650,description:"+18 фізичної атаки",damage:18},
{id:"vitality",name:"Камінь життя",icon:"💚",category:"component",price:650,description:"+180 здоров'я",hp:180},
{id:"arcane-dust",name:"Арканний пил",icon:"🔮",category:"component",price:700,description:"+22 магічної сили",magic:22},
{id:"swift-boots",name:"Чоботи мандрівника",icon:"🥾",category:"component",price:600,description:"+25 швидкості руху",move:25},
{id:"steel-mail",name:"Сталева кольчуга",icon:"🛡️",category:"component",price:700,description:"+18 броні",armor:18},
{id:"blood-gem",name:"Кривавий самоцвіт",icon:"🩸",category:"component",price:750,description:"+5% вампіризму",lifesteal:5},
{id:"phoenix",name:"Клинок Фенікса",icon:"🔥",category:"weapon",price:2200,description:"+45 атаки. Кожна четверта атака завдає +35 вогняної шкоди.",damage:45,crit:8},
{id:"frost-plate",name:"Крижаний панцир",icon:"❄️",category:"defense",price:1900,description:"+350 HP, +25 броні.",hp:350,armor:25},
{id:"void-orb",name:"Сфера Порожнечі",icon:"🟣",category:"magic",price:2500,description:"+60 магічної сили, +120 мани.",magic:60},
{id:"storm-boots",name:"Чоботи Бурі",icon:"🌪️",category:"mobility",price:1600,description:"+45 швидкості руху, +10% швидкості атаки.",move:45,attackSpeed:10},
{id:"blood-amulet",name:"Амулет Кровопивці",icon:"🩸",category:"recovery",price:2400,description:"+20 атаки, +12% вампіризму.",damage:20,lifesteal:12},
{id:"hourglass",name:"Пісочний годинник",icon:"⌛",category:"special",price:2800,description:"+35 магічної сили. Активний ефект: невразливість на 1,2 с (перезарядка 90 с).",magic:35,active:"Невразливість 1,2 с · 90 с"},
{id:"guardian",name:"Серце Вартового",icon:"💠",category:"defense",price:2600,description:"+520 HP, +18 броні, +2 HP/с.",hp:520,armor:18,regen:2},
{id:"stormfang",name:"Ікло бурі",icon:"⚡",category:"weapon",price:2450,description:"+32 атаки, +18% швидкості атаки.",damage:32,attackSpeed:18},
{id:"archmage",name:"Посох архімага",icon:"🪄",category:"magic",price:2350,description:"+85 магічної сили.",magic:85},
{id:"shadowstep",name:"Мантія тіней",icon:"🌑",category:"mobility",price:2100,description:"+25 атаки, +35 швидкості руху, +8% криту.",damage:25,move:35,crit:8},
{id:"sun-aegis",name:"Егіда сонця",icon:"☀️",category:"defense",price:2900,description:"+400 HP, +35 броні.",hp:400,armor:35},
{id:"oracle",name:"Око Оракула",icon:"👁️",category:"special",price:2550,description:"+45 магічної сили, +8 HP/с регенерації.",magic:45,regen:8},
{id:"healing-potion",name:"Зілля зцілення",icon:"🧪",category:"consumable",price:150,description:"Відновлює 30% максимального здоров'я.",active:"Миттєве лікування"},
{id:"mana-tonic",name:"Еліксир мани",icon:"💧",category:"consumable",price:130,description:"Відновлює 35% мани.",active:"Відновлення мани"},
{id:"ward",name:"Оберіг-варта",icon:"🔆",category:"consumable",price:120,description:"Відкриває огляд навколо місця встановлення на 30 секунд.",active:"Огляд 30 с"},
{id:"smoke",name:"Димова бомба",icon:"🌫️",category:"consumable",price:180,description:"Дає коротке прискорення на 2 секунди.",active:"Прискорення 2 с"}
];
export const CATEGORY_LABELS:Record<string,string>={all:"Усі",weapon:"Зброя",magic:"Магія",defense:"Захист",mobility:"Мобільність",recovery:"Відновлення",special:"Особливі",component:"Компоненти",consumable:"Витратні"};

export type Recipe={itemId:string;components:string[];combineCost:number};
export const RECIPES:Recipe[]=[
{itemId:"phoenix",components:["iron-edge","blood-gem"],combineCost:850},
{itemId:"frost-plate",components:["vitality","steel-mail"],combineCost:650},
{itemId:"void-orb",components:["arcane-dust","arcane-dust"],combineCost:1100},
{itemId:"storm-boots",components:["swift-boots","swift-boots"],combineCost:450},
{itemId:"blood-amulet",components:["iron-edge","blood-gem"],combineCost:950},
{itemId:"guardian",components:["vitality","steel-mail"],combineCost:1000},
{itemId:"stormfang",components:["iron-edge","swift-boots"],combineCost:900},
{itemId:"archmage",components:["arcane-dust","arcane-dust"],combineCost:1000},
{itemId:"shadowstep",components:["swift-boots","iron-edge"],combineCost:850},
{itemId:"sun-aegis",components:["vitality","steel-mail"],combineCost:1300},
{itemId:"oracle",components:["arcane-dust","vitality"],combineCost:1200}
];
