window.COURSE = {
"audio": [],
"review": {"key": ["repasar", "", "复习"], "title": "总复习", "sum": "所有课的混合练习，看看哪些已经记住了。"},
"units": [
{"id": "nombres", "title": "名词和冠词", "lessons": [
{
"id": "genero", "key": ["el / la", "", "阳性 / 阴性"], "title": "名词的阴阳性",
"sum": "每个西班牙语名词不是阳性就是阴性。怎么看出来，怎么记。",
"secs": [
{"h": "名词有性别", "b": [
{"t": "note", "x": "中文的名词没有性别。西班牙语里，每个名词不是**阳性**（masculino）就是**阴性**（femenino）。这不只是“男”和“女”：书是阳性，桌子是阴性。"},
{"t": "note", "x": "性别决定前面的冠词和后面的形容词用哪种形式。所以记一个名词的时候，要连同 **el**（阳性）或 **la**（阴性）一起记。"},
{"t": "vocab", "items": [["el libro", "", "书（阳性）"], ["la mesa", "", "桌子（阴性）"], ["el chico", "", "男孩"], ["la chica", "", "女孩"]]}
]},
{"h": "看词尾：-o 和 -a", "b": [
{"t": "note", "x": "大多数以 **-o** 结尾的名词是阳性，以 **-a** 结尾的名词是阴性。"},
{"t": "vocab", "items": [["el vaso", "", "杯子"], ["la casa", "", "房子、家"], ["el gato", "", "猫（公）"], ["la gata", "", "猫（母）"]]},
{"t": "note", "x": "指人和动物的时候，常常把 -o 换成 -a 就成了阴性。"},
{"t": "ex", "items": [["el amigo → la amiga", "", "朋友（男）→ 朋友（女）"], ["el chico → la chica", "", "男孩 → 女孩"], ["el hermano → la hermana", "", "兄弟 → 姐妹"]]}
]},
{"h": "别的词尾", "b": [
{"t": "note", "x": "以辅音结尾、指人的阳性名词，加 **-a** 变成阴性。"},
{"t": "ex", "items": [["el profesor → la profesora", "", "老师（男）→ 老师（女）"], ["el español → la española", "", "西班牙人（男）→ 西班牙人（女）"]]},
{"t": "note", "x": "以 **-ción**、**-sión**、**-dad** 结尾的名词是阴性。"},
{"t": "vocab", "items": [["la canción", "", "歌"], ["la televisión", "", "电视"], ["la ciudad", "", "城市"], ["la universidad", "", "大学"]]},
{"t": "note", "x": "以 **-e** 或别的辅音结尾的名词，阳性阴性都有，只能一个一个记。"},
{"t": "vocab", "items": [["el café", "", "咖啡"], ["la leche", "", "牛奶"], ["el árbol", "", "树"], ["la flor", "", "花"]]},
{"t": "note", "x": "以 **-ante**、**-ista** 结尾、指人的名词，男女同形，只换冠词。"},
{"t": "ex", "items": [["el estudiante / la estudiante", "", "学生（男）/ 学生（女）"], ["el artista / la artista", "", "艺术家（男）/ 艺术家（女）"]]}
]},
{"h": "常见的例外", "b": [
{"t": "warn", "x": "有几个很常用的词不按 -o / -a 的规律，要单独记。", "items": [["el día", "", "天、日子"], ["la mano", "", "手"], ["el mapa", "", "地图"], ["el problema", "", "问题"], ["la foto", "", "照片"]]},
{"t": "wrong", "good": ["el problema", "", "问题"], "bad": ["la problema", "problema 以 -a 结尾，但它是阳性"]},
{"t": "wrong", "good": ["la mano", "", "手"], "bad": ["el mano", "mano 以 -o 结尾，但它是阴性"]}
]}
],
"practice": [
{"k": "pick", "q": "“mesa”（桌子）前面用哪个？", "opts": ["la mesa", "el mesa"], "why": "mesa 以 -a 结尾，是阴性。"},
{"k": "pick", "q": "“libro”（书）前面用哪个？", "opts": ["el libro", "la libro"], "why": "libro 以 -o 结尾，是阳性。"},
{"k": "pick", "q": "“朋友（女）”怎么说？", "opts": ["la amiga", "el amigo", "la amigo"], "why": "指人的时候，-o 换成 -a，冠词用 la。"},
{"k": "pick", "q": "哪一个是阴性名词？", "opts": ["ciudad", "problema", "día"], "why": "以 -dad 结尾的名词是阴性。problema 和 día 是阳性的例外。"},
{"k": "pick", "q": "“día”（天）前面用哪个？", "opts": ["el día", "la día"], "why": "día 以 -a 结尾，但它是阳性。"},
{"k": "pick", "q": "“mano”（手）前面用哪个？", "opts": ["la mano", "el mano"], "why": "mano 以 -o 结尾，但它是阴性。"},
{"k": "pick", "q": "“老师（女）”怎么说？", "opts": ["la profesora", "la profesor", "el profesora"], "why": "profesor 加 -a 变成阴性，冠词用 la。"},
{"k": "pick", "q": "哪一个是阳性名词？", "opts": ["mapa", "casa", "canción"], "why": "mapa 是阳性的例外。casa 和 canción 是阴性。"},
{"k": "pick", "q": "“la estudiante” 说的是谁？", "opts": ["女学生", "男学生"], "why": "estudiante 男女同形，冠词 la 说明是女的。"},
{"k": "pick", "say": "la leche", "q": "你听到的是什么意思？", "opts": ["牛奶", "咖啡", "花"]},
{"k": "pick", "say": "el árbol", "q": "你听到的是什么意思？", "opts": ["树", "花", "杯子"]},
{"k": "build", "from": "那个女孩", "to": "la chica", "tiles": ["la", "chica"], "extra": ["el", "chico"]},
{"k": "build", "from": "那座城市", "to": "la ciudad", "tiles": ["la", "ciudad"], "extra": ["el", "día"]}
]
},
{
"id": "plural", "key": ["-s / -es", "", "复数"], "title": "名词的复数",
"sum": "超过一个就要用复数：什么时候加 -s，什么时候加 -es。",
"secs": [
{"h": "单数和复数", "b": [
{"t": "note", "x": "中文说“一本书”“三本书”，“书”字不变。西班牙语的名词有**单数**和**复数**两种形式：超过一个，就要用复数。"},
{"t": "note", "x": "冠词也要跟着变：**el → los**，**la → las**。"},
{"t": "vocab", "items": [["el libro", "", "书（单数）"], ["los libros", "", "书（复数）"], ["la casa", "", "房子（单数）"], ["las casas", "", "房子（复数）"]]}
]},
{"h": "元音结尾：加 -s", "b": [
{"t": "note", "x": "以元音（a、e、i、o、u）结尾的名词，加 **-s**。"},
{"t": "ex", "items": [["el amigo → los amigos", "", "朋友"], ["la mesa → las mesas", "", "桌子"], ["el café → los cafés", "", "咖啡"], ["la noche → las noches", "", "夜晚"]]}
]},
{"h": "辅音结尾：加 -es", "b": [
{"t": "note", "x": "以辅音结尾的名词，加 **-es**。"},
{"t": "ex", "items": [["el árbol → los árboles", "", "树"], ["la ciudad → las ciudades", "", "城市"], ["el profesor → los profesores", "", "老师"], ["la flor → las flores", "", "花"]]},
{"t": "warn", "x": "以 **-z** 结尾的名词，先把 z 换成 **c**，再加 -es。", "items": [["el lápiz → los lápices", "", "铅笔"], ["la vez → las veces", "", "次"]]},
{"t": "warn", "x": "以 **-ión** 结尾的名词，复数去掉重音符号。", "items": [["la canción → las canciones", "", "歌"], ["la televisión → las televisiones", "", "电视"]]}
]},
{"h": "以 -s 结尾的词", "b": [
{"t": "note", "x": "最后一个音节不重读、以 **-s** 结尾的名词，复数不变，只换冠词。"},
{"t": "ex", "items": [["el lunes → los lunes", "", "星期一"], ["el cumpleaños → los cumpleaños", "", "生日"]]}
]},
{"h": "男女在一起", "b": [
{"t": "note", "x": "一群人里有男有女的时候，用阳性复数。**los amigos** 可以是“男性朋友们”，也可以是“有男有女的朋友们”；**las amigas** 只指女性。"},
{"t": "ex", "items": [["los amigos", "", "朋友们（都是男的，或者有男有女）"], ["las amigas", "", "朋友们（都是女的）"], ["los padres", "", "父母"], ["los hermanos", "", "兄弟姐妹"]]}
]}
],
"practice": [
{"k": "pick", "q": "“libro” 的复数是？", "opts": ["libros", "libroes", "libro"], "why": "以元音结尾，加 -s。"},
{"k": "pick", "q": "“ciudad” 的复数是？", "opts": ["ciudades", "ciudads", "ciudad"], "why": "以辅音结尾，加 -es。"},
{"k": "pick", "q": "“lápiz” 的复数是？", "opts": ["lápices", "lápizes", "lápizs"], "why": "z 换成 c，再加 -es。"},
{"k": "pick", "q": "“la mesa” 的复数是？", "opts": ["las mesas", "los mesas", "la mesas"], "why": "名词加 -s，冠词 la 变成 las。"},
{"k": "pick", "q": "“el árbol” 的复数是？", "opts": ["los árboles", "los árbols", "las árboles"], "why": "以辅音结尾，加 -es；冠词 el 变成 los。"},
{"k": "pick", "q": "“canción” 的复数是？", "opts": ["canciones", "canciónes", "cancións"], "why": "加 -es，重音符号去掉。"},
{"k": "pick", "q": "一个男性朋友和两个女性朋友，合在一起怎么说？", "opts": ["los amigos", "las amigas"], "why": "有男有女，用阳性复数。"},
{"k": "pick", "q": "“el lunes” 的复数是？", "opts": ["los lunes", "los luneses"], "why": "以不重读的 -s 结尾，名词不变，只换冠词。"},
{"k": "pick", "say": "las flores", "q": "你听到的是什么意思？", "opts": ["花（复数）", "花（单数）", "树（复数）"]},
{"k": "pick", "say": "los cafés", "q": "你听到的是什么意思？", "opts": ["咖啡（复数）", "咖啡（单数）", "房子（复数）"]},
{"k": "build", "from": "那些房子", "to": "las casas", "tiles": ["las", "casas"], "extra": ["los", "casa"]},
{"k": "build", "from": "那些老师（有男有女）", "to": "los profesores", "tiles": ["los", "profesores"], "extra": ["las", "profesor"]}
]
},
{
"id": "articulos", "key": ["el · un", "", "定冠词 · 不定冠词"], "title": "冠词",
"sum": "el、la 和 un、una 有什么区别，什么时候合成 al 和 del，什么时候不用冠词。",
"secs": [
{"h": "两种冠词", "b": [
{"t": "note", "x": "中文没有冠词。西班牙语的名词前面常常要加一个小词，叫**冠词**，它要和名词的性别、单复数一致。"},
{"t": "note", "x": "**定冠词**（el、la、los、las）指说话的人和听话的人都知道的那个东西，像“这个、那个”。**不定冠词**（un、una、unos、unas）指第一次提到的、不确定的一个，像“一个、某个”。"}
]},
{"h": "定冠词：el、la、los、las", "b": [
{"t": "vocab", "items": [["el", "", "阳性单数"], ["la", "", "阴性单数"], ["los", "", "阳性复数"], ["las", "", "阴性复数"]]},
{"t": "ex", "items": [["La casa es grande.", "", "那座房子很大。"], ["El café está caliente.", "", "咖啡是热的。"], ["Los niños están en el parque.", "", "孩子们在公园里。"], ["Las flores son bonitas.", "", "那些花很漂亮。"]]}
]},
{"h": "不定冠词：un、una、unos、unas", "b": [
{"t": "vocab", "items": [["un", "", "阳性单数：一个"], ["una", "", "阴性单数：一个"], ["unos", "", "阳性复数：一些"], ["unas", "", "阴性复数：一些"]]},
{"t": "ex", "items": [["Tengo un libro.", "", "我有一本书。"], ["Hay una farmacia cerca.", "", "附近有一家药店。"], ["Tengo unos amigos en China.", "", "我在中国有一些朋友。"], ["Compro unas flores.", "", "我买一些花。"]]},
{"t": "note", "x": "第一次提到用 **un / una**，再提到同一个东西就用 **el / la**。"},
{"t": "ex", "items": [["Tengo un perro. El perro se llama Coco.", "", "我有一只狗。这只狗叫 Coco。"]]}
]},
{"h": "al 和 del", "b": [
{"t": "note", "x": "介词 **a**（到）和 **de**（……的、从）碰到 **el**，要合成一个词：**a + el = al**，**de + el = del**。碰到 la、los、las 不合并。"},
{"t": "ex", "items": [["Voy al parque.", "", "我去公园。"], ["Voy a la playa.", "", "我去海滩。"], ["El libro del profesor.", "", "（男）老师的书。"], ["La casa de la profesora.", "", "（女）老师的房子。"]]},
{"t": "wrong", "good": ["Voy al cine.", "", "我去电影院。"], "bad": ["Voy a el cine.", "a + el 一定要合成 al"]}
]},
{"h": "不用冠词的时候", "b": [
{"t": "note", "x": "说职业、身份，或者说数量不确定的东西，常常不加冠词。"},
{"t": "ex", "items": [["Soy profesora.", "", "我是老师。"], ["Bebo agua.", "", "我喝水。"], ["Hay árboles.", "", "有树。"], ["No tengo dinero.", "", "我没有钱。"]]},
{"t": "wrong", "good": ["Soy estudiante.", "", "我是学生。"], "bad": ["Soy una estudiante.", "说职业、身份，一般不加 un / una"]}
]}
],
"practice": [
{"k": "pick", "q": "“___ casa es grande.”（那座房子很大。）", "opts": ["La", "El", "Las"], "why": "casa 是阴性单数，用 la。"},
{"k": "pick", "q": "“Tengo ___ libro.”（我有一本书。）", "opts": ["un", "una", "unos"], "why": "libro 是阳性单数，第一次提到，用 un。"},
{"k": "pick", "q": "“Voy ___ parque.”（我去公园。）", "opts": ["al", "a el", "a la"], "why": "a + el 合成 al。"},
{"k": "pick", "q": "“El libro ___ profesor.”（老师的书。）", "opts": ["del", "de el", "de la"], "why": "de + el 合成 del。"},
{"k": "pick", "q": "“Voy ___ playa.”（我去海滩。）", "opts": ["a la", "al", "a el"], "why": "playa 是阴性，a 和 la 不合并。"},
{"k": "pick", "q": "“我是学生。”怎么说？", "opts": ["Soy estudiante.", "Soy un estudiante.", "Soy el estudiante."], "why": "说职业、身份，一般不加冠词。"},
{"k": "pick", "q": "“___ flores son bonitas.”（那些花很漂亮。）", "opts": ["Las", "Los", "La"], "why": "flores 是阴性复数，用 las。"},
{"k": "pick", "q": "“Compro ___ flores.”（我买一些花。）", "opts": ["unas", "unos", "una"], "why": "flores 是阴性复数，“一些”用 unas。"},
{"k": "pick", "say": "una farmacia", "q": "你听到的是什么意思？", "opts": ["一家药店", "那家药店", "一些药店"]},
{"k": "build", "from": "我有一只狗。", "to": "Tengo un perro.", "tiles": ["Tengo", "un", "perro"], "extra": ["una", "el"]},
{"k": "build", "from": "我去电影院。", "to": "Voy al cine.", "tiles": ["Voy", "al", "cine"], "extra": ["a", "el"]},
{"k": "build", "from": "孩子们在公园里。", "to": "Los niños están en el parque.", "tiles": ["Los", "niños", "están", "en", "el", "parque"], "extra": ["las", "un"]}
]
}
]}
]
};
