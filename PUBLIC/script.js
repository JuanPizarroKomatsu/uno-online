const socket = io();

const menu =
document.getElementById("menu");

const pantallaSala =
document.getElementById("pantallaSala");

const juego =
document.getElementById("juego");

const crearSala =
document.getElementById("crearSala");

const unirseSala =
document.getElementById("unirseSala");

const btnCPU =
document.getElementById("btnCPU");

const codigoSala =
document.getElementById("codigoSala");

const estadoSala =
document.getElementById("estadoSala");

const entrarSala =
document.getElementById("entrarSala");

const nombreJugador =
document.getElementById("nombreJugador");

const codigoIngresado =
document.getElementById("codigoIngresado");

const estado =
document.getElementById("estado");

const mano =
document.getElementById("mano");

const cartaCentral =
document.getElementById("carta-central");

const botonRobar =
document.getElementById("robar");

const contador =
document.getElementById("contador");

let cartasJugador = [];
let cartasCPU = [];
let esMiTurno = false;
let modoCPU = false;

let mazoCPU = [];

let cartaMesaCPU = null;

crearSala.addEventListener(
"click",
()=>{

    if(
        nombreJugador.value.trim() === ""
    ){

        alert(
        "Ingresa tu nombre"
        );

        return;

    }

    socket.emit(
        "crearSala",
        nombreJugador.value
    );

});

unirseSala.addEventListener(
"click",
()=>{

    if(
        nombreJugador.value.trim() === ""
    ){

        alert(
        "Ingresa tu nombre"
        );

        return;

    }

    menu.style.display =
    "none";

    pantallaSala.style.display =
    "block";

});

entrarSala.addEventListener(
"click",
()=>{

    socket.emit(
        "unirseSala",
        {
            nombre:
            nombreJugador.value,

            codigo:
            codigoIngresado.value
            .toUpperCase()
        }
    );

});

btnCPU.addEventListener(
"click",
()=>{

    menu.style.display =
    "none";

    juego.style.display =
    "block";

    iniciarModoCPU();

});

socket.on(
"salaCreada",
(codigo)=>{

    menu.style.display =
    "none";

    pantallaSala.style.display =
    "block";

    codigoSala.innerHTML =
    "Sala: " + codigo;

});

socket.on(
"esperandoJugador",
()=>{

    estadoSala.innerHTML =
    "Esperando jugador...";

});

socket.on(
"iniciarJuego",
()=>{

    pantallaSala.style.display =
    "none";

    juego.style.display =
    "block";

});

function obtenerColorCSS(color){

    if(color==="Rojo") return "red";
    if(color==="Azul") return "blue";
    if(color==="Verde") return "green";
    if(color==="Amarillo") return "gold";

    return "white";

}

function mostrarCartaCentral(carta){

    cartaCentral.innerHTML =
    carta.numero;

    cartaCentral.style.backgroundColor =
    obtenerColorCSS(
    carta.color
    );

    cartaCentral.style.color =

    carta.color === "Amarillo"
    ? "black"
    : "white";

}

function mostrarCartas(){

    mano.innerHTML = "";

    cartasJugador.forEach(
    (carta,index)=>{

        const boton =
        document.createElement(
        "button"
        );

boton.innerHTML =
carta.numero +
"<br>" +
carta.color;

        boton.style.backgroundColor =
        obtenerColorCSS(
        carta.color
        );

        boton.onclick =
        ()=>{

            if(
            !esMiTurno
            ){
                return;
            }
if(modoCPU){

    if(

        carta.color !==
        cartaMesaCPU.color &&

        carta.numero !==
        cartaMesaCPU.numero

    ){

        alert(
        "Debes jugar mismo color o número"
        );

        return;

    }

}
            cartasJugador.splice(
index,
1
);

if(modoCPU){

    cartaMesaCPU =
    carta;

    mostrarCartaCentral(
    cartaMesaCPU
    );

    if(
        cartasJugador.length === 0
    ){

        alert(
        "🏆 ¡GANASTE!"
        );

        return;

    }
contador.innerHTML =
"Cartas restantes: "
+ mazoCPU.length;
    esMiTurno = false;

    estado.innerHTML =
    "🤖 Turno CPU";

    turnoCPU();

}
else{

    socket.emit(
    "jugarCarta",
    {
        carta:carta,
        cartasRestantes:
        cartasJugador.length
    }
    );

}

mostrarCartas();

        };

        mano.appendChild(
        boton
        );

    });

}

botonRobar.addEventListener(
"click",
()=>{

    if(modoCPU){

        if(
            mazoCPU.length > 0
        ){

            cartasJugador.push(
            mazoCPU.pop()
            );

            mostrarCartas();

            contador.innerHTML =
            "Cartas restantes: "
            + mazoCPU.length;

            esMiTurno = false;

            estado.innerHTML =
            "🤖 Turno CPU";

            turnoCPU();

        }

        return;

    }

    socket.emit(
    "robarCarta"
    );

});

socket.on(
"cartaRobada",
(carta)=>{

    cartasJugador.push(
    carta
    );

    mostrarCartas();

});

socket.on(
"actualizarContador",
(cantidad)=>{

    contador.innerHTML =
    "Cartas restantes: "
    + cantidad;

});

socket.on(
"recibirCartas",
(cartas)=>{

    cartasJugador =
    cartas;

    mostrarCartas();

});

socket.on(
"cartaCentral",
(carta)=>{

    mostrarCartaCentral(
    carta
    );

});

socket.on(
"actualizarCartaCentral",
(carta)=>{

    mostrarCartaCentral(
    carta
    );

});

socket.on(
"tuTurno",
()=>{

    esMiTurno = true;

    estado.innerHTML =
    "🟢 Tu turno";

});

socket.on(
"esperaTurno",
()=>{

    esMiTurno = false;

    estado.innerHTML =
    "🔴 Esperando rival";

});

socket.on(
"partidaIniciada",
()=>{

    estado.innerHTML =
    "🎮 Partida iniciada";

});
function crearMazoCPU(){

    mazoCPU = [];

    const colores = [
        "Rojo",
        "Azul",
        "Verde",
        "Amarillo"
    ];

    for(let color of colores){

        for(
            let numero = 0;
            numero <= 9;
            numero++
        ){

            mazoCPU.push({
                color,
                numero
            });

        }

    }

    mazoCPU.sort(
        ()=>Math.random()-0.5
    );

}

function iniciarModoCPU(){

    modoCPU = true;

    crearMazoCPU();

    cartasJugador = [];
    cartasCPU = [];

    for(let i=0;i<7;i++){

        cartasJugador.push(
        mazoCPU.pop()
        );

        cartasCPU.push(
        mazoCPU.pop()
        );

    }

    cartaMesaCPU =
    mazoCPU.pop();

    mostrarCartaCentral(
    cartaMesaCPU
    );

    mostrarCartas();

    contador.innerHTML =
    "Cartas restantes: "
    + mazoCPU.length;

    estado.innerHTML =
    "🟢 Tu turno";

    esMiTurno = true;

}

function turnoCPU(){

    setTimeout(
    ()=>{

        let jugo = false;

        for(
            let i=0;
            i<cartasCPU.length;
            i++
        ){

            const carta =
            cartasCPU[i];

            if(

                carta.color ===
                cartaMesaCPU.color ||

                carta.numero ===
                cartaMesaCPU.numero

            ){

                cartaMesaCPU =
                carta;

                cartasCPU.splice(
                i,
                1
                );

                mostrarCartaCentral(
                cartaMesaCPU
                );

                jugo = true;

                break;

            }

        }

        if(!jugo){

            if(
                mazoCPU.length > 0
            ){

                cartasCPU.push(
                mazoCPU.pop()
                );

            }

        }

        contador.innerHTML =
        "Cartas restantes: "
        + mazoCPU.length;

        if(
            cartasCPU.length === 0
        ){

            alert(
            "💀 La CPU ganó"
            );

            return;

        }

        esMiTurno = true;

        estado.innerHTML =
        "🟢 Tu turno";

    },
    1000
    );

}