// Local storage compartido
(function () {
    const CLAVE_LIBROS = "coliber-libros-v1";
    const CLAVE_CARGA_INICIAL = "coliber-libros-iniciales-v1";
    const CLAVE_CARGA_AMPLIADA = "coliber-libros-ampliados-v1";
    const LIBROS_INICIALES = [
        {
            id: 1,
            categoria: "Novela",
            nombre: "Cien años de soledad",
            autor: "Gabriel García Márquez",
            precio: 58000,
            stock: 12,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuXbtEFUOUZoIQF5EusFjLySqDOJQOn0UMSI1ABJgXAUy0SPB1n7U3AWg&s=10"
        },
        {
            id: 2,
            categoria: "Novela",
            nombre: "La sombra del viento",
            autor: "Carlos Ruiz Zafón",
            precio: 52000,
            stock: 7,
            foto: "https://www.planetadelibros.com.mx/usuaris/libros/fotos/142/original/portada_la-sombra-del-viento_carlos-ruiz-zafon_201608051859.jpg"
        },
        {
            id: 3,
            categoria: "Desarrollo personal",
            nombre: "Hábitos atómicos",
            autor: "James Clear",
            precio: 69000,
            stock: 0,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/cc/ba/ccba2ff79ff5b56b6ea5fd6ed89ffe1b.jpg"
        },
        {
            id: 4,
            categoria: "Infantil",
            nombre: "El principito",
            autor: "Antoine de Saint-Exupéry",
            precio: 32000,
            stock: 23,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/d9/1f/d91fe3e3e534deec6995a67458a17126.jpg"
        },
        {
            id: 5,
            categoria: "Historia",
            nombre: "Sapiens",
            autor: "Yuval Noah Harari",
            precio: 74000,
            stock: 4,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/6c/02/6c0237449459de3e1be4328378fb2b13.jpg"
        },
        {
            id: 6,
            categoria: "Clásicos",
            nombre: "Orgullo y prejuicio",
            autor: "Jane Austen",
            precio: 45000,
            stock: 0,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSO8Ox8OXrDUhH8q_MdQ0MY_TUstB8PaQpOQxLpxnJsU2Ju-CcYooP9CA&s=10"
        },
        {
            id: 7,
            categoria: "Fantasía",
            nombre: "Los juegos del hambre",
            autor: "Suzanne Collins",
            precio: 50000,
            stock: 9,
            foto: "https://www.exlibris.com.co/imagenes/9786287/978628775012.JPG"
        },
        {
            id: 8,
            categoria: "Desarrollo personal",
            nombre: "El poder del ahora",
            autor: "Eckhart Tolle",
            precio: 62000,
            stock: 3,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/1f/31/1f314eb5b2c37514a3c766f0dc5aa9f5.jpg"
        },
        {
            id: 9,
            categoria: "Terror",
            nombre: "It (Eso)",
            autor: "Stephen King",
            precio: 85000,
            stock: 8,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/df/43/df43923a18c57cfc02206ef54e50f192.jpg"
        },
        {
            id: 10,
            categoria: "Terror",
            nombre: "Drácula",
            autor: "Bram Stoker",
            precio: 42000,
            stock: 15,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/15/e5/15e55a11bf7ab69d43d90567a7b55827.jpg"
        },
        {
            id: 11,
            categoria: "Terror",
            nombre: "Frankenstein",
            autor: "Mary Shelley",
            precio: 39000,
            stock: 10,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkfIXR50HVBVydmKhV3h42S_bs8I1vSXA7IthoBdgfRYyf6ZAON6pCGJKy&s=10"
        },
        {
            id: 12,
            categoria: "Novela",
            nombre: "El amor en los tiempos del cólera",
            autor: "Gabriel García Márquez",
            precio: 55000,
            stock: 6,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/80/74/80749c93eb00161f4f84deb9f48280a4.jpg"
        },
        {
            id: 13,
            categoria: "Fantasía",
            nombre: "Harry Potter y la piedra filosofal",
            autor: "J.K. Rowling",
            precio: 48000,
            stock: 14,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/f5/f2/f5f2e2edd647784f07b709f1fef82d1c.jpg"
        },
        {
            id: 14,
            categoria: "Clásicos",
            nombre: "Don Quijote de la Mancha",
            autor: "Miguel de Cervantes",
            precio: 60000,
            stock: 5,
            foto: "https://www.tornamesa.co/imagenes/9788466/978846623664.webp"
        },
        {
            id: 15,
            categoria: "Historia",
            nombre: "Breve historia del tiempo",
            autor: "Stephen Hawking",
            precio: 53000,
            stock: 7,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/c1/d5/c1d562eb8d27c7af22c9f981f4de04f1.jpg"
        },
        {
            id: 16,
            categoria: "Infantil",
            nombre: "Matilda",
            autor: "Roald Dahl",
            precio: 35000,
            stock: 18,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSv2LxZw_Nhe5BryIlJ_YR5zdUf1qH3zkGovL9_ZXlXReNw8-xAE_WhzwW-&s=10"
        },
        {
            id: 17,
            categoria: "Desarrollo personal",
            nombre: "Cómo ganar amigos e influir sobre las personas",
            autor: "Dale Carnegie",
            precio: 47000,
            stock: 11,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIPMqyvI1gRsvRGW0hJBZjsgYyVzx4LM4ZYh7SZpQeiE58UBh4VLix1XPH&s=10"
        },
        {
            id: 18,
            categoria: "Terror",
            nombre: "El resplandor",
            autor: "Stephen King",
            precio: 68000,
            stock: 9,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/df/f6/dff6e1ce324ef328e378029002402afa.jpg"
        },
        {
            id: 19,
            categoria: "Terror",
            nombre: "El gato negro",
            autor: "Edgar Allan Poe",
            precio: 35000,
            stock: 13,
            foto: "https://covers.storytel.com/jpg-640/9783986770853.b5af0d99-8873-4de5-9ec5-2cd2efada3f2?optimize=high&quality=70&width=600"
        },
        {
            id: 20,
            categoria: "Novela",
            nombre: "El alquimista",
            autor: "Paulo Coelho",
            precio: 45000,
            stock: 10,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcobuOQFIGH0fPH7UefzR50ueWlypi-DNIiKnhEcL0smsiXn8340B537Q&s=10"
        }
    ];

    const LIBROS_AMPLIADOS = [
        {
            categoria: "Novela",
            nombre: "Cien años de soledad",
            autor: "Gabriel García Márquez",
            descripcion: "Descubre la fascinante historia de la familia Buendía a lo largo de varias generaciones en el mágico pueblo de Macondo, donde el amor, la soledad y los acontecimientos extraordinarios marcan su destino.",
            precio: 58000,
            stock: 12,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuXbtEFUOUZoIQF5EusFjLySqDOJQOn0UMSI1ABJgXAUy0SPB1n7U3AWg&s=10",
            editorial: "Editorial Sudamericana",
            referencia: "COL-NOV-001",
            edicion: "Por verificar",
            anio: 1967,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Hábitos atómicos",
            autor: "James Clear",
            descripcion: "Aprende cómo pequeños cambios diarios pueden generar grandes resultados. Este libro ofrece estrategias prácticas para construir buenos hábitos, eliminar los malos y mejorar continuamente tu vida.",
            precio: 69000,
            stock: 0,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/cc/ba/ccba2ff79ff5b56b6ea5fd6ed89ffe1b.jpg",
            editorial: "Diana",
            referencia: "COL-DES-003",
            edicion: "Por verificar",
            anio: 2018,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "El principito",
            autor: "Antoine de Saint-Exupéry",
            descripcion: "Acompaña a un pequeño príncipe en un viaje por diferentes planetas, donde descubrirá el valor de la amistad, el amor y la importancia de mirar el mundo más allá de las apariencias.",
            precio: 32000,
            stock: 23,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/d9/1f/d91fe3e3e534deec6995a67458a17126.jpg",
            editorial: "Reynal & Hitchcock",
            referencia: "COL-INF-004",
            edicion: "Por verificar",
            anio: 1943,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Sapiens",
            autor: "Yuval Noah Harari",
            descripcion: "Un recorrido fascinante por la historia de la humanidad, desde los primeros seres humanos hasta las sociedades modernas. Explora cómo evolucionamos y transformamos el mundo mediante nuestras ideas y creencias.",
            precio: 74000,
            stock: 4,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/6c/02/6c0237449459de3e1be4328378fb2b13.jpg",
            editorial: "Debate",
            referencia: "COL-HIS-005",
            edicion: "Por verificar",
            anio: 2011,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Orgullo y prejuicio",
            autor: "Jane Austen",
            descripcion: "Elizabeth Bennet y el reservado señor Darcy protagonizan una historia de amor, diferencias sociales y prejuicios. Una novela que invita a reflexionar sobre las apariencias, el orgullo y las relaciones humanas.",
            precio: 45000,
            stock: 0,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSO8Ox8OXrDUhH8q_MdQ0MY_TUstB8PaQpOQxLpxnJsU2Ju-CcYooP9CA&s=10",
            editorial: "T. Egerton",
            referencia: "COL-CLA-006",
            edicion: "Por verificar",
            anio: 1813,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Los juegos del hambre",
            autor: "Suzanne Collins",
            descripcion: "En un futuro donde el poder controla cada aspecto de la sociedad, Katniss Everdeen deberá luchar por sobrevivir en una competencia mortal transmitida para todo el país. Una historia de valentía, resistencia y esperanza.",
            precio: 50000,
            stock: 9,
            foto: "https://www.exlibris.com.co/imagenes/9786287/978628775012.JPG",
            editorial: "Scholastic",
            referencia: "COL-FAN-007",
            edicion: "Por verificar",
            anio: 2008,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "It (Eso)",
            autor: "Stephen King",
            descripcion: "En el pueblo de Derry, un grupo de amigos enfrenta una presencia aterradora que adopta la forma de sus peores miedos. Años después, deberán regresar para enfrentarse nuevamente al oscuro secreto de su infancia.",
            precio: 85000,
            stock: 8,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/df/43/df43923a18c57cfc02206ef54e50f192.jpg",
            editorial: "Viking Press",
            referencia: "COL-TER-009",
            edicion: "Por verificar",
            anio: 1986,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "La sombra del viento",
            autor: "Carlos Ruiz Zafón",
            descripcion: "En la Barcelona de posguerra, Daniel descubre un libro misterioso que cambiará su vida. Su búsqueda por conocer al autor lo llevará a descubrir secretos, amores y oscuros misterios del pasado.",
            precio: 52000,
            stock: 7,
            foto: "https://www.planetadelibros.com.mx/usuaris/libros/fotos/142/original/portada_la-sombra-del-viento_carlos-ruiz-zafon_201608051859.jpg",
            editorial: "Planeta",
            referencia: "COL-NOV-002",
            edicion: "Por verificar",
            anio: 2001,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "El poder del ahora",
            autor: "Eckhart Tolle",
            descripcion: "Una invitación a vivir plenamente el presente, dejando atrás las preocupaciones del pasado y la ansiedad por el futuro. Descubre herramientas para desarrollar la conciencia y encontrar tranquilidad interior.",
            precio: 62000,
            stock: 3,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/1f/31/1f314eb5b2c37514a3c766f0dc5aa9f5.jpg",
            editorial: "Gaia",
            referencia: "COL-DES-008",
            edicion: "Por verificar",
            anio: 1997,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Matilda",
            autor: "Roald Dahl",
            descripcion: "Matilda es una niña extraordinariamente inteligente que descubre que posee poderes especiales. Con ingenio, valentía y mucho amor por los libros, enfrentará situaciones injustas y demostrará que la inteligencia puede cambiarlo todo.",
            precio: 35000,
            stock: 18,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSv2LxZw_Nhe5BryIlJ_YR5zdUf1qH3zkGovL9_ZXlXReNw8-xAE_WhzwW-&s=10",
            editorial: "Jonathan Cape",
            referencia: "COL-INF-016",
            edicion: "Por verificar",
            anio: 1988,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Breve historia del tiempo",
            autor: "Stephen Hawking",
            descripcion: "Explora los grandes misterios del universo de manera accesible: el origen del tiempo, los agujeros negros, el Big Bang y la naturaleza del espacio. Una lectura fascinante para quienes desean comprender el cosmos.",
            precio: 53000,
            stock: 7,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/c1/d5/c1d562eb8d27c7af22c9f981f4de04f1.jpg",
            editorial: "Bantam Books",
            referencia: "COL-HIS-015",
            edicion: "Por verificar",
            anio: 1988,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Don Quijote de la Mancha",
            autor: "Miguel de Cervantes",
            descripcion: "Acompaña a Don Quijote y su fiel escudero Sancho Panza en divertidas y extraordinarias aventuras. Una obra universal que combina humor, imaginación y reflexiones sobre los ideales y la realidad.",
            precio: 60000,
            stock: 5,
            foto: "https://www.tornamesa.co/imagenes/9788466/978846623664.webp",
            editorial: "Francisco de Robles",
            referencia: "COL-CLA-014",
            edicion: "Por verificar",
            anio: 1605,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Harry Potter y la piedra filosofal",
            autor: "J.K. Rowling",
            descripcion: "Harry Potter descubre que es un mago y comienza sus aventuras en Hogwarts, una escuela de magia llena de secretos, criaturas extraordinarias y amistades inolvidables. El inicio de una saga llena de fantasía y aventuras.",
            precio: 48000,
            stock: 14,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/f5/f2/f5f2e2edd647784f07b709f1fef82d1c.jpg",
            editorial: "Bloomsbury",
            referencia: "COL-FAN-013",
            edicion: "Por verificar",
            anio: 1997,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Drácula",
            autor: "Bram Stoker",
            descripcion: "El conde Drácula esconde un oscuro secreto que amenaza la vida de quienes lo rodean. A través de diarios y cartas, se desarrolla una inquietante historia de vampiros, misterio y suspenso.",
            precio: 42000,
            stock: 15,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/15/e5/15e55a11bf7ab69d43d90567a7b55827.jpg",
            editorial: "Archibald Constable",
            referencia: "COL-TER-010",
            edicion: "Por verificar",
            anio: 1897,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "La chica del tren",
            autor: "Paula Hawkins",
            descripcion: "Una historia de misterio y suspenso sobre una mujer que presencia algo extraño durante sus viajes diarios en tren.",
            precio: 52000,
            stock: 8,
            foto: "https://images.cdn2.buscalibre.com/fit-in/660x660/f8/ab/f8ab9b6f14fbed3e52cc8bce99421c06.jpg",
            editorial: "Planeta",
            referencia: "COL-NOV-021",
            edicion: "Por verificar",
            anio: 2015,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Cómo ganar amigos e influir sobre las personas",
            autor: "Dale Carnegie",
            descripcion: "Descubre principios prácticos para mejorar tus relaciones personales y profesionales, comunicarte de manera efectiva, generar confianza y desarrollar habilidades para relacionarte mejor con los demás.",
            precio: 47000,
            stock: 0,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIPMqyvI1gRsvRGW0hJBZjsgYyVzx4LM4ZYh7SZpQeiE58UBh4VLix1XPH&s=10",
            editorial: "Elipse",
            referencia: "COL-DES-017",
            edicion: "Por verificar",
            anio: 1936,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Charlie y la fábrica de chocolate",
            autor: "Roald Dahl",
            descripcion: "Charlie vive una aventura extraordinaria al descubrir los secretos de una misteriosa fábrica de chocolate.",
            precio: 38000,
            stock: 12,
            foto: "https://i.pinimg.com/736x/0e/da/60/0eda6063f1b7a196ed72af1d195b2097.jpg",
            editorial: "Alfaguara",
            referencia: "COL-INF-038",
            edicion: "Por verificar",
            anio: 1964,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Homo Deus",
            autor: "Yuval Noah Harari",
            descripcion: "Una reflexión sobre el futuro de la humanidad, la tecnología y los posibles cambios de la sociedad.",
            precio: 69000,
            stock: 6,
            foto: "https://www.penguinlibros.com/co/1688833/homo-deus.jpg",
            editorial: "Debate",
            referencia: "COL-HIS-048",
            edicion: "Por verificar",
            anio: 2015,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Crimen y castigo",
            autor: "Fiódor Dostoyevski",
            descripcion: "Un hombre comete un crimen y enfrenta las consecuencias psicológicas y morales de sus actos.",
            precio: 52000,
            stock: 7,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlGPJHau2fY6QqVFnbmRLL_aXf08z-7RO2GBCzq9NlZSpwN1h9LamPV5k8&s=10",
            editorial: "Alianza Editorial",
            referencia: "COL-CLA-058",
            edicion: "Por verificar",
            anio: 1866,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "El hobbit",
            autor: "J. R. R. Tolkien",
            descripcion: "Bilbo Bolsón emprende una aventura inesperada junto a un grupo de enanos para recuperar un tesoro.",
            precio: 52000,
            stock: 8,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2GzVuceAOnB4ZCXlo4qhqLJG-U1kBwDznF2H328MMKjqS0hxnZ4TJ6tw&s=10",
            editorial: "Minotauro",
            referencia: "COL-FAN-068",
            edicion: "Por verificar",
            anio: 1937,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Frankenstein",
            autor: "Mary Shelley",
            descripcion: "Víctor Frankenstein desafía los límites de la ciencia al crear una criatura a partir de restos humanos. Una historia sobre la ambición, la soledad y las consecuencias de jugar a ser Dios.",
            precio: 39000,
            stock: 10,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkfIXR50HVBVydmKhV3h42S_bs8I1vSXA7IthoBdgfRYyf6ZAON6pCGJKy&s=10",
            editorial: "Lackington, Hughes, Harding, Mavor & Jones",
            referencia: "COL-TER-011",
            edicion: "Por verificar",
            anio: 1818,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "El código Da Vinci",
            autor: "Dan Brown",
            descripcion: "Una investigación llena de enigmas, símbolos y secretos históricos que conduce a una revelación inesperada.",
            precio: 58000,
            stock: 7,
            foto: "https://images.cdn2.buscalibre.com/fit-in/660x660/ef/0f/ef0fe302954a688d71d2a988393ad609.jpg",
            editorial: "Planeta",
            referencia: "COL-NOV-022",
            edicion: "Por verificar",
            anio: 2003,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "El hombre en busca de sentido",
            autor: "Viktor Frankl",
            descripcion: "Una reflexión sobre la capacidad humana de encontrar propósito y esperanza incluso en circunstancias difíciles.",
            precio: 49000,
            stock: 8,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/f6/d0/f6d0aba3e83069dee397322df8889ec4.jpg",
            editorial: "Herder",
            referencia: "COL-DES-029",
            edicion: "Por verificar",
            anio: 1946,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Alicia en el país de las maravillas",
            autor: "Lewis Carroll",
            descripcion: "Alicia descubre un mundo fantástico lleno de personajes sorprendentes y situaciones extraordinarias.",
            precio: 35000,
            stock: 10,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqSaJeiCwFbVETslKJMC44ATMhgLfzLbgV3d7r6wZZ0ERFVDS-bk8emZU&s=10",
            editorial: "Austral",
            referencia: "COL-INF-039",
            edicion: "Por verificar",
            anio: 1865,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "21 lecciones para el siglo XXI",
            autor: "Yuval Noah Harari",
            descripcion: "Analiza los principales desafíos políticos, sociales y tecnológicos del mundo contemporáneo.",
            precio: 65000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmQt_2beNnXLSM7_drLcOb7RKrn12VFw7zIDmrohu63mXhePZrM1HcOPo&s=10",
            editorial: "Debate",
            referencia: "COL-HIS-049",
            edicion: "Por verificar",
            anio: 2018,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Los miserables",
            autor: "Victor Hugo",
            descripcion: "Una historia sobre la justicia, la redención y las desigualdades sociales en la Francia del siglo XIX.",
            precio: 65000,
            stock: 5,
            foto: "https://m.media-amazon.com/images/I/811H9ZY231L._UF1000,1000_QL80_.jpg",
            editorial: "Alianza Editorial",
            referencia: "COL-CLA-059",
            edicion: "Por verificar",
            anio: 1862,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "El señor de los anillos: La comunidad del anillo",
            autor: "J. R. R. Tolkien",
            descripcion: "Un grupo de personajes emprende un peligroso viaje para destruir un anillo de enorme poder.",
            precio: 65000,
            stock: 6,
            foto: "https://www.librouro.com/portadas/0/7/7/4/9/978844507749.JPG",
            editorial: "Minotauro",
            referencia: "COL-FAN-069",
            edicion: "Por verificar",
            anio: 1954,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "El resplandor",
            autor: "Stephen King",
            descripcion: "Jack Torrance acepta trabajar como cuidador de un hotel aislado durante el invierno junto a su familia. Lo que parece una oportunidad para comenzar de nuevo se convierte en una pesadilla marcada por fuerzas sobrenaturales y terror psicológico.",
            precio: 68000,
            stock: 9,
            foto: "https://images.cdn3.buscalibre.com/fit-in/360x360/df/f6/dff6e1ce324ef328e378029002402afa.jpg",
            editorial: "Doubleday",
            referencia: "COL-TER-018",
            edicion: "Por verificar",
            anio: 1977,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "Como agua para chocolate",
            autor: "Laura Esquivel",
            descripcion: "Una historia que combina amor, tradición familiar y gastronomía en una trama llena de emociones.",
            precio: 46000,
            stock: 9,
            foto: "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1715946985i/73716.jpg",
            editorial: "Debolsillo",
            referencia: "COL-NOV-023",
            edicion: "Por verificar",
            anio: 1989,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Padre rico, padre pobre",
            autor: "Robert Kiyosaki",
            descripcion: "Una introducción a la educación financiera y a las diferentes formas de comprender el dinero.",
            precio: 55000,
            stock: 10,
            foto: "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1174874398i/449854.jpg",
            editorial: "Aguilar",
            referencia: "COL-DES-030",
            edicion: "Por verificar",
            anio: 1997,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Las crónicas de Narnia: El león, la bruja y el armario",
            autor: "C. S. Lewis",
            descripcion: "Cuatro hermanos descubren un mundo mágico donde deberán enfrentarse a grandes desafíos.",
            precio: 42000,
            stock: 8,
            foto: "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1716042370i/174109.jpg",
            editorial: "Destino",
            referencia: "COL-INF-040",
            edicion: "Por verificar",
            anio: 1950,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Armas, gérmenes y acero",
            autor: "Jared Diamond",
            descripcion: "Explora los factores geográficos, ambientales e históricos que influyeron en el desarrollo de las civilizaciones.",
            precio: 72000,
            stock: 5,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/f9/6a/f96a137c2a428958920505e7868ef525.jpg",
            editorial: "Debate",
            referencia: "COL-HIS-050",
            edicion: "Por verificar",
            anio: 1997,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Moby Dick",
            autor: "Herman Melville",
            descripcion: "Un capitán emprende una obsesiva persecución de una enorme ballena blanca.",
            precio: 49000,
            stock: 6,
            foto: "https://images.librotea.com/uploads/media/2018/11/29/moby-dick.jpeg",
            editorial: "Austral",
            referencia: "COL-CLA-060",
            edicion: "Por verificar",
            anio: 1851,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Percy Jackson y el ladrón del rayo",
            autor: "Rick Riordan",
            descripcion: "Un joven descubre su origen mitológico y se embarca en una aventura relacionada con los dioses griegos.",
            precio: 48000,
            stock: 9,
            foto: "https://images.cdn1.buscalibre.com/fit-in/360x360/1c/2f/1c2fbf7e86fa1fe661842eb2bac1c579.jpg",
            editorial: "Salamandra",
            referencia: "COL-FAN-070",
            edicion: "Por verificar",
            anio: 2005,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "El gato negro",
            autor: "Edgar Allan Poe",
            descripcion: "Un hombre comienza a experimentar una inquietante transformación marcada por la violencia, la culpa y la obsesión con un misterioso gato negro. Un relato psicológico que explora los rincones más oscuros de la mente humana.",
            precio: 35000,
            stock: 0,
            foto: "https://covers.storytel.com/jpg-640/9783986770853.b5af0d99-8873-4de5-9ec5-2cd2efada3f2?optimize=high&quality=70&width=600",
            editorial: "United States Saturday Post",
            referencia: "COL-TER-019",
            edicion: "Por verificar",
            anio: 1843,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "Rayuela",
            autor: "Julio Cortázar",
            descripcion: "Una novela experimental que explora el amor, la búsqueda personal y las relaciones humanas.",
            precio: 62000,
            stock: 5,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuWB7D6SXW1LKBezsRid1CUgm1xXJuHKijuYe8qoe7cA&s=10",
            editorial: "Alfaguara",
            referencia: "COL-NOV-024",
            edicion: "Por verificar",
            anio: 1963,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Los 7 hábitos de la gente altamente efectiva",
            autor: "Stephen R. Covey",
            descripcion: "Principios y estrategias para mejorar la productividad, las relaciones y el desarrollo personal.",
            precio: 65000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdHfSR1qoXVk7sl50ANSiT-JImsDWpG4UMwphNOO568MbB40aFO-0evH4&s=10",
            editorial: "Paidós",
            referencia: "COL-DES-031",
            edicion: "Por verificar",
            anio: 1989,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "El libro de la selva",
            autor: "Rudyard Kipling",
            descripcion: "Mowgli crece en la selva acompañado de animales que le enseñan importantes lecciones de vida.",
            precio: 36000,
            stock: 9,
            foto: "https://www.planetadelibros.com.co/usuaris/libros/fotos/232/original/portada___201609262150.jpg",
            editorial: "Alianza Editorial",
            referencia: "COL-INF-041",
            edicion: "Por verificar",
            anio: 1894,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "La Segunda Guerra Mundial",
            autor: "Antony Beevor",
            descripcion: "Un recorrido histórico por los acontecimientos, protagonistas y consecuencias de la Segunda Guerra Mundial.",
            precio: 85000,
            stock: 4,
            foto: "https://images.cdn3.buscalibre.com/fit-in/520x520/ba/80/ba80283f8790e51c72e39b3fc6b5756c.jpg",
            editorial: "Crítica",
            referencia: "COL-HIS-051",
            edicion: "Por verificar",
            anio: 2012,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "La metamorfosis",
            autor: "Franz Kafka",
            descripcion: "Un hombre despierta convertido en un insecto y debe afrontar el rechazo y el aislamiento.",
            precio: 32000,
            stock: 12,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmqHB254Dq6lkIUFRnfgXsQhIDPL4u0GleJKa662XWAjpFjXjfm-AC6ZQ&s=10",
            editorial: "Alianza Editorial",
            referencia: "COL-CLA-061",
            edicion: "Por verificar",
            anio: 1915,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Eragon",
            autor: "Christopher Paolini",
            descripcion: "Un joven encuentra un huevo de dragón y descubre un destino que cambiará su mundo.",
            precio: 55000,
            stock: 7,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/a0/9e/a09efeecddabe2e19ad2f9b22507c5a6.jpg",
            editorial: "Roca Editorial",
            referencia: "COL-FAN-071",
            edicion: "Por verificar",
            anio: 2002,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Cementerio de animales",
            autor: "Stephen King",
            descripcion: "Una familia descubre un lugar misterioso donde los muertos parecen regresar a la vida.",
            precio: 59000,
            stock: 7,
            foto: "https://i.pinimg.com/736x/4d/06/32/4d063244f7c94ceafa3a5b7d8c03a25d.jpg",
            editorial: "Debolsillo",
            referencia: "COL-TER-078",
            edicion: "Por verificar",
            anio: 1983,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "La casa de los espíritus",
            autor: "Isabel Allende",
            descripcion: "Una saga familiar que mezcla historia, amor, memoria y elementos sobrenaturales.",
            precio: 55000,
            stock: 6,
            foto: "https://m.media-amazon.com/images/S/pv-target-images/6ee71a128dac94e8e8f5fc8e5ad056f2d21f622f89602981d337df4370bb9b85.jpg",
            editorial: "Plaza & Janés",
            referencia: "COL-NOV-025",
            edicion: "Por verificar",
            anio: 1982,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "El monje que vendió su Ferrari",
            autor: "Robin Sharma",
            descripcion: "Una historia sobre la búsqueda del equilibrio, la felicidad y el propósito de vida.",
            precio: 48000,
            stock: 9,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/8e/51/8e51be9cfe480ca9eb5d6429e19d1c86.jpg",
            editorial: "Debolsillo",
            referencia: "COL-DES-032",
            edicion: "Por verificar",
            anio: 1997,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Pinocho",
            autor: "Carlo Collodi",
            descripcion: "Las aventuras de un muñeco de madera que desea convertirse en un niño de verdad.",
            precio: 33000,
            stock: 11,
            foto: "https://www.editorialjuventud.es/wp-content/uploads/3289-1.jpg",
            editorial: "Juventud",
            referencia: "COL-INF-042",
            edicion: "Por verificar",
            anio: 1883,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Los cañones de agosto",
            autor: "Barbara W. Tuchman",
            descripcion: "Relata los acontecimientos políticos y militares que marcaron el comienzo de la Primera Guerra Mundial.",
            precio: 68000,
            stock: 5,
            foto: "https://www.rbalibros.com/medio/2022/05/20/los-canones-de-agosto_91f23823_315x479.jpg",
            editorial: "Península",
            referencia: "COL-HIS-052",
            edicion: "Por verificar",
            anio: 1962,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "El retrato de Dorian Gray",
            autor: "Oscar Wilde",
            descripcion: "Un joven busca conservar su belleza mientras un retrato refleja las consecuencias de sus decisiones.",
            precio: 39000,
            stock: 9,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0lO0bQTTwQMY1u_mW1v3kaHHjHLd7udeTPsKt_0Ao0nlkBjSobuu6b4Q&s=10",
            editorial: "Austral",
            referencia: "COL-CLA-062",
            edicion: "Por verificar",
            anio: 1890,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "El nombre del viento",
            autor: "Patrick Rothfuss",
            descripcion: "Un misterioso personaje relata su vida, sus aprendizajes y sus aventuras en un mundo fantástico.",
            precio: 68000,
            stock: 5,
            foto: "https://i.pinimg.com/736x/b3/26/73/b32673e1f490adad5e9b0024ee4d055b.jpg",
            editorial: "Plaza & Janés",
            referencia: "COL-FAN-072",
            edicion: "Por verificar",
            anio: 2007,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Carrie",
            autor: "Stephen King",
            descripcion: "Una joven sometida al rechazo y las burlas descubre poderes extraordinarios que cambiarán su vida.",
            precio: 49000,
            stock: 8,
            foto: "https://m.media-amazon.com/images/I/81YqhMAqxuL._AC_UF1000,1000_QL80_.jpg",
            editorial: "Debolsillo",
            referencia: "COL-TER-079",
            edicion: "Por verificar",
            anio: 1974,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "La tregua",
            autor: "Mario Benedetti",
            descripcion: "La historia de un hombre que descubre nuevas emociones y oportunidades para amar en medio de su rutina.",
            precio: 42000,
            stock: 8,
            foto: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhlfCYac90GXYU_TeAytCy9QRynQSlXParC6x27JvMEZ4r6IuBu8_ahcugcscNAdX19xsHwAJVMpqFHJfM4_V_HOdFpU5xZIJAAC8rwYqamUxBBggoxh-v0JhNr9QPaLWZ-Yun74OHUr2M/s1600/3.jpg",
            editorial: "Alfaguara",
            referencia: "COL-NOV-026",
            edicion: "Por verificar",
            anio: 1960,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Piense y hágase rico",
            autor: "Napoleon Hill",
            descripcion: "Una obra sobre mentalidad, perseverancia y principios para alcanzar objetivos personales y profesionales.",
            precio: 45000,
            stock: 7,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtrsWUlv34BIOuAqAsEQc0_8oR7F2erOxU7OnzxKCXKFTFfTEFs8y_eIe1&s=10",
            editorial: "Obelisco",
            referencia: "COL-DES-033",
            edicion: "Por verificar",
            anio: 1937,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Peter Pan",
            autor: "J. M. Barrie",
            descripcion: "Una aventura en el País de Nunca Jamás donde la imaginación y la amistad son protagonistas.",
            precio: 35000,
            stock: 8,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVzop1VvSU64gm7VI97MEpMqMDy1t_qZFFkEvfOhb_1JiThxe7oBQrqQjT&s=10",
            editorial: "Alianza Editorial",
            referencia: "COL-INF-043",
            edicion: "Por verificar",
            anio: 1911,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Historia de Colombia y sus oligarquías",
            autor: "Antonio Caballero",
            descripcion: "Un recorrido por diferentes momentos de la historia política y social de Colombia.",
            precio: 59000,
            stock: 7,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSouVlJdXy7L__hDPV3vATvwL9H0VFSgAm82kkWvGphxVjoEvvt37mM8XM&s=10",
            editorial: "Crítica",
            referencia: "COL-HIS-053",
            edicion: "Por verificar",
            anio: 2018,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Jane Eyre",
            autor: "Charlotte Brontë",
            descripcion: "Una joven enfrenta dificultades y descubre el amor mientras lucha por su independencia.",
            precio: 52000,
            stock: 6,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/35/77/3577c231acdfc71af17b166c843c8e22.jpg",
            editorial: "Alianza Editorial",
            referencia: "COL-CLA-063",
            edicion: "Por verificar",
            anio: 1847,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Mistborn: El imperio final",
            autor: "Brandon Sanderson",
            descripcion: "Un grupo de rebeldes planea desafiar a un gobernante poderoso mediante habilidades mágicas.",
            precio: 62000,
            stock: 6,
            foto: "https://images.librotea.com/uploads/media/2021/11/22/imperio-final.jpeg",
            editorial: "Nova",
            referencia: "COL-FAN-073",
            edicion: "Por verificar",
            anio: 2006,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Misery",
            autor: "Stephen King",
            descripcion: "Un escritor queda atrapado bajo el cuidado de una admiradora cuya obsesión se vuelve aterradora.",
            precio: 55000,
            stock: 6,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/77/bf/77bff0fcfee5ba68fae460b43335ea4a.jpg",
            editorial: "Debolsillo",
            referencia: "COL-TER-080",
            edicion: "Por verificar",
            anio: 1987,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "El psicoanalista",
            autor: "John Katzenbach",
            descripcion: "Un thriller psicológico en el que un profesional debe descubrir quién amenaza su vida.",
            precio: 57000,
            stock: 6,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/42/a5/42a51092825ccd066598fa178b3d332b.jpg",
            editorial: "Ediciones B",
            referencia: "COL-NOV-027",
            edicion: "Por verificar",
            anio: 2002,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "El sutil arte de que (casi todo) te importe un carajo",
            autor: "Mark Manson",
            descripcion: "Una perspectiva directa sobre cómo establecer prioridades y concentrarse en lo verdaderamente importante.",
            precio: 59000,
            stock: 8,
            foto: "https://images.cdn2.buscalibre.com/fit-in/660x660/76/f9/76f99bd969947d71cf23582d7bb74457.jpg",
            editorial: "HarperCollins",
            referencia: "COL-DES-034",
            edicion: "Por verificar",
            anio: 2016,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "El mago de Oz",
            autor: "L. Frank Baum",
            descripcion: "Dorothy emprende un viaje mágico para regresar a casa junto a nuevos amigos.",
            precio: 36000,
            stock: 7,
            foto: "https://www.penguinlibros.com/co/1712584/el-maravilloso-mago-de-oz.jpg",
            editorial: "Porrúa",
            referencia: "COL-INF-044",
            edicion: "Por verificar",
            anio: 1900,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "El diario de Ana Frank",
            autor: "Ana Frank",
            descripcion: "El testimonio personal de una joven que documentó su vida durante la persecución nazi.",
            precio: 39000,
            stock: 10,
            foto: "https://images.librotea.com/uploads/media/2020/06/26/clasicos-diario-de-ana-frank.jpeg",
            editorial: "Debolsillo",
            referencia: "COL-HIS-054",
            edicion: "Por verificar",
            anio: 1947,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Fahrenheit 451",
            autor: "Ray Bradbury",
            descripcion: "En una sociedad donde los libros están prohibidos, un bombero comienza a cuestionar el sistema.",
            precio: 45000,
            stock: 8,
            foto: "https://m.media-amazon.com/images/I/61wtqek8ONL._UF1000,1000_QL80_.jpg",
            editorial: "Minotauro",
            referencia: "COL-CLA-064",
            edicion: "Por verificar",
            anio: 1953,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Alicia a través del espejo",
            autor: "Lewis Carroll",
            descripcion: "Alicia atraviesa un espejo y descubre un mundo extraordinario lleno de personajes fantásticos.",
            precio: 35000,
            stock: 8,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/a9/f7/a9f7b66dcbe3c5164b98e0a333b14501.jpg",
            editorial: "Austral",
            referencia: "COL-FAN-074",
            edicion: "Por verificar",
            anio: 1871,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "El exorcista",
            autor: "William Peter Blatty",
            descripcion: "Una niña comienza a experimentar sucesos inexplicables que llevan a buscar ayuda religiosa.",
            precio: 52000,
            stock: 7,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/6b/3d/6b3dde0db6385eb6333c824e928f03ea.jpg",
            editorial: "B de Bolsillo",
            referencia: "COL-TER-081",
            edicion: "Por verificar",
            anio: 1971,
            condicion: "Nuevo"
        },
        {
            categoria: "Novela",
            nombre: "La paciente silenciosa",
            autor: "Alex Michaelides",
            descripcion: "Una mujer deja de hablar después de un crimen y un psicoterapeuta intenta descubrir la verdad.",
            precio: 59000,
            stock: 7,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/8b/27/8b27d8b5a308cf8ac02429549648937b.jpg",
            editorial: "Alfaguara",
            referencia: "COL-NOV-028",
            edicion: "Por verificar",
            anio: 2019,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Inteligencia emocional",
            autor: "Daniel Goleman",
            descripcion: "Explora la importancia de reconocer, comprender y gestionar las emociones propias y ajenas.",
            precio: 62000,
            stock: 5,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/aa/f2/aaf27a7ebb64d5852047d67921bd5500.jpg",
            editorial: "Kairós",
            referencia: "COL-DES-035",
            edicion: "Por verificar",
            anio: 1995,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "Coraline",
            autor: "Neil Gaiman",
            descripcion: "Una niña descubre una puerta hacia un mundo alternativo que esconde secretos inquietantes.",
            precio: 44000,
            stock: 9,
            foto: "https://website-assets.studocu.com/img/document_thumbnails/6427e25841d6c9efce1fbe5f5c5c1ee5/thumb_1200_1702.png",
            editorial: "Salamandra",
            referencia: "COL-INF-045",
            edicion: "Por verificar",
            anio: 2002,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "Una breve historia de casi todo",
            autor: "Bill Bryson",
            descripcion: "Una explicación accesible de los descubrimientos científicos y los grandes misterios del universo.",
            precio: 62000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRFoAv8Y26-lAUDA95U-2LUb6tOEqRRWXMCJSOgHdTwe8udNm5FHDC28J6L&s=10",
            editorial: "RBA",
            referencia: "COL-HIS-055",
            edicion: "Por verificar",
            anio: 2003,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "1984",
            autor: "George Orwell",
            descripcion: "Una sociedad controlada por un régimen totalitario vigila cada aspecto de la vida de sus ciudadanos.",
            precio: 46000,
            stock: 10,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/7c/e0/7ce03e4c05d9fddd15da8429d3228cde.jpg",
            editorial: "Debolsillo",
            referencia: "COL-CLA-065",
            edicion: "Por verificar",
            anio: 1949,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "Stardust",
            autor: "Neil Gaiman",
            descripcion: "Un joven cruza hacia un mundo mágico en busca de una estrella caída del cielo.",
            precio: 49000,
            stock: 6,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/d3/d0/e97196975f5968a5747c7d0c62744942.jpg",
            editorial: "Salamandra",
            referencia: "COL-FAN-075",
            edicion: "Por verificar",
            anio: 1999,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "La llamada de Cthulhu",
            autor: "H. P. Lovecraft",
            descripcion: "Una investigación revela la existencia de una antigua entidad que amenaza la comprensión humana.",
            precio: 38000,
            stock: 10,
            foto: "https://images.cdn2.buscalibre.com/fit-in/360x360/10/88/1088a245c1b622bd0124a29f35bf2ce9.jpg",
            editorial: "Alianza Editorial",
            referencia: "COL-TER-082",
            edicion: "Por verificar",
            anio: 1928,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "La magia del orden",
            autor: "Marie Kondo",
            descripcion: "Una guía para organizar los espacios y conservar aquello que aporta valor a la vida cotidiana.",
            precio: 52000,
            stock: 7,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/3d/0e/3d0e38bf4214283eacc14128045d4f14.jpg",
            editorial: "Aguilar",
            referencia: "COL-DES-036",
            edicion: "Por verificar",
            anio: 2011,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "El jardín secreto",
            autor: "Frances Hodgson Burnett",
            descripcion: "Una niña descubre un jardín abandonado que transforma su vida y la de quienes la rodean.",
            precio: 39000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmr1SgbR1un7VA7hQaCe1_Oc-9tvMogvEZHIyz80JcY4-OjxvE5r9HBpvF&s=10",
            editorial: "Alianza Editorial",
            referencia: "COL-INF-046",
            edicion: "Por verificar",
            anio: 1911,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "La historia del mundo",
            autor: "J. M. Roberts",
            descripcion: "Una visión general de los acontecimientos y transformaciones que marcaron la historia de la humanidad.",
            precio: 78000,
            stock: 4,
            foto: "https://images.cdn1.buscalibre.com/fit-in/660x660/59/9f/599f7e2080ce366fe5f1ae67c2eca35b.jpg",
            editorial: "Penguin",
            referencia: "COL-HIS-056",
            edicion: "Por verificar",
            anio: 1976,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Madame Bovary",
            autor: "Gustave Flaubert",
            descripcion: "Una mujer busca escapar de su vida cotidiana persiguiendo ideales románticos y materiales.",
            precio: 44000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdmF9ubWKoRvhIi59NMEBvVI4iV7nKn7tE0ZpCgvv0ng&s=10",
            editorial: "Alianza Editorial",
            referencia: "COL-CLA-066",
            edicion: "Por verificar",
            anio: 1856,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "El castillo ambulante",
            autor: "Diana Wynne Jones",
            descripcion: "Sophie descubre un mundo de magia y hechizos al encontrarse con un misterioso castillo ambulante.",
            precio: 47000,
            stock: 7,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBsikMh5st1etd9uMxNy_tCyNYsB3rtidPGvyFU0YPxA&s=10",
            editorial: "Nocturna",
            referencia: "COL-FAN-076",
            edicion: "Por verificar",
            anio: 1986,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "Otra vuelta de tuerca",
            autor: "Henry James",
            descripcion: "Una institutriz comienza a presenciar fenómenos inquietantes mientras cuida a dos niños.",
            precio: 36000,
            stock: 8,
            foto: "https://www.otroangulo.info/fabricaweb/wp-content/uploads/henry-james-10.jpg",
            editorial: "Austral",
            referencia: "COL-TER-083",
            edicion: "Por verificar",
            anio: 1898,
            condicion: "Nuevo"
        },
        {
            categoria: "Desarrollo personal",
            nombre: "Mindset: La actitud del éxito",
            autor: "Carol S. Dweck",
            descripcion: "Explica cómo la mentalidad influye en el aprendizaje, la superación de obstáculos y el desarrollo de habilidades.",
            precio: 56000,
            stock: 6,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREqfTfJ9ywFszkhvEG9U2qUSb3NbthYpogy8u_aJwUXA&s=10",
            editorial: "Sirio",
            referencia: "COL-DES-037",
            edicion: "Por verificar",
            anio: 2006,
            condicion: "Nuevo"
        },
        {
            categoria: "Infantil",
            nombre: "La historia interminable",
            autor: "Michael Ende",
            descripcion: "Un niño descubre un libro mágico que lo transporta a un mundo fantástico en peligro.",
            precio: 48000,
            stock: 7,
            foto: "https://libreriatemis.com/wp-content/uploads/2020/09/18-533-0016.jpg",
            editorial: "Alfaguara",
            referencia: "COL-INF-047",
            edicion: "Por verificar",
            anio: 1979,
            condicion: "Nuevo"
        },
        {
            categoria: "Historia",
            nombre: "SPQR: Una historia de la antigua Roma",
            autor: "Mary Beard",
            descripcion: "Un recorrido por la historia de Roma, sus instituciones, personajes y transformaciones sociales.",
            precio: 75000,
            stock: 5,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-s1lqKiZ2U3MOzI5gEAVngTWQ4G0SKU03WVA5QzTOAA&s=10",
            editorial: "Crítica",
            referencia: "COL-HIS-057",
            edicion: "Por verificar",
            anio: 2015,
            condicion: "Nuevo"
        },
        {
            categoria: "Clásicos",
            nombre: "Los hermanos Karamázov",
            autor: "Fiódor Dostoyevski",
            descripcion: "Una familia marcada por los conflictos, la fe, la moral y las relaciones humanas.",
            precio: 72000,
            stock: 4,
            foto: "https://images.cdn3.buscalibre.com/fit-in/660x660/7b/b1/7bb12823686e96de54d1827f51c07114.jpg",
            editorial: "Alba Editorial",
            referencia: "COL-CLA-067",
            edicion: "Por verificar",
            anio: 1880,
            condicion: "Nuevo"
        },
        {
            categoria: "Fantasía",
            nombre: "El océano al final del camino",
            autor: "Neil Gaiman",
            descripcion: "Un hombre recuerda una experiencia extraordinaria de su infancia relacionada con fuerzas sobrenaturales.",
            precio: 51000,
            stock: 5,
            foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSD47EC-Bz5oN79jlRJPtgsCoIMyrej_kEkyMXNvA536g&s=10",
            editorial: "Salamandra",
            referencia: "COL-FAN-077",
            edicion: "Por verificar",
            anio: 2013,
            condicion: "Nuevo"
        },
        {
            categoria: "Terror",
            nombre: "La semilla del diablo",
            autor: "Ira Levin",
            descripcion: "Una mujer sospecha que las personas que la rodean esconden un inquietante secreto sobre su embarazo.",
            precio: 45000,
            stock: 6,
            foto: "https://m.media-amazon.com/images/M/MV5BYjQyMzI3ZjUtZDUzNC00MWM4LWJhYWEtZTM2ZTEzZjY0Y2Q1XkEyXkFqcGc@._V1_.jpg",
            editorial: "Booket",
            referencia: "COL-TER-084",
            edicion: "Por verificar",
            anio: 1967,
            condicion: "Usado"
        }
    ];

    function leer() {
        try {
            const guardado = localStorage.getItem(CLAVE_LIBROS);

            if (!guardado) {
                return [];
            }

            const libros = JSON.parse(guardado);

            if (Array.isArray(libros)) {
                return libros;
            }

            return [];
        } catch {
            return [];
        }
    }

    function guardar(libros) {
        localStorage.setItem(CLAVE_LIBROS, JSON.stringify(libros));
    }

    function datosIniciales(id, nombre) {
        return LIBROS_AMPLIADOS.find((libro) => libro.nombre === nombre)
            || LIBROS_INICIALES.find((libro) => String(libro.id) === String(id) && libro.nombre === nombre)
            || null;
    }

    function descripcionInicial(id, nombre) {
        const libro = datosIniciales(id, nombre);
        return libro ? libro.descripcion || "" : "";
    }

    function cargarLibrosIniciales() {
        try {
            const guardado = localStorage.getItem(CLAVE_LIBROS);
            if (guardado !== null && localStorage.getItem(CLAVE_CARGA_INICIAL) === "1") {
                return;
            }

            const libros = leer();
            const idsGuardados = new Set(libros.map((libro) => String(libro.id)));
            const faltantes = LIBROS_INICIALES.filter((libro) => !idsGuardados.has(String(libro.id)));
            guardar([...faltantes, ...libros]);
            localStorage.setItem(CLAVE_CARGA_INICIAL, "1");
        } catch {
        }
    }
    cargarLibrosIniciales();

    // Incorpora los nuevos títulos una sola vez, sin cambiar los IDs ni las existencias guardadas.
    function cargarLibrosAmpliados() {
        try {
            if (localStorage.getItem(CLAVE_CARGA_AMPLIADA) === "1") return;

            const libros = leer();
            const nombres = new Set(libros.map((libro) => String(libro.nombre || "").trim().toLocaleLowerCase("es")));
            let siguienteId = libros.reduce((mayor, libro) => {
                const id = Number(libro.id);
                return Number.isSafeInteger(id) && id > mayor ? id : mayor;
            }, 0);
            const faltantes = [];

            LIBROS_AMPLIADOS.forEach((libro) => {
                const nombre = libro.nombre.trim().toLocaleLowerCase("es");
                if (nombres.has(nombre)) return;
                siguienteId += 1;
                faltantes.push({ ...libro, id: siguienteId });
                nombres.add(nombre);
            });

            if (faltantes.length > 0) guardar([...libros, ...faltantes]);
            localStorage.setItem(CLAVE_CARGA_AMPLIADA, "1");
        } catch {
        }
    }
    cargarLibrosAmpliados();
    window.ColiberLibros = { clave: CLAVE_LIBROS, leer, guardar, datosIniciales, descripcionInicial };
})();
