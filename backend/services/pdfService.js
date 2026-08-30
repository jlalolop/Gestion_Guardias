const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const formatearHora = (hora) => hora?.slice(0, 5);

/*
En este codigo se realiza todo lo relacionado con la creacion de los informes, tenemos dos metodos uno que genera el 
informe para un dia en especifico y otro para generar el informe de un intervalo de tiempo que seria una semana en especifico
o un mes, se usan las plantillas html que estan en la carpeta templates.
*/

const tramosHorario = {
    '08:15': 'Primera Hora',
    '09:15': 'Segunda Hora',
    '10:15': 'Tercera Hora',
    '11:15': 'Recreo',
    '11:45': 'Cuarta Hora',
    '12:45': 'Quinta Hora',
    '13:45': 'Sexta Hora'
};
const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${day}/${month}/${year}`;
};

const obtenerFecha = (fecha) => {
    const d = new Date(fecha);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

exports.generarInformeDia = async ({ fecha, guardias }) => {

    let filas = "";
    const vacio = "No hubo incidencias";
    console.log(guardias);

    guardias.forEach(g => {

        filas += `
            <tr>
                <td>${tramosHorario[formatearHora(g.hora_inicio)]}</td>
                <td>${g.nombre}</td>
                <td>${g.aula || g.espacio}</td>
                <td>${g.incidencias || vacio}</td>

            </tr>
        `;

    });

    const htmlPath = path.join(__dirname, "../templates/guardiasDia.html");

    let html = fs.readFileSync(htmlPath, "utf8");

    html = html.replace("{{FECHA}}", formatearFecha(fecha));
    html = html.replace("{{FILAS}}", filas);

    const browser = await puppeteer.launch();

    try {
        const page = await browser.newPage();

        await page.setContent(html, {
            waitUntil: "networkidle0"
        });

        return await page.pdf({
            format: "A4",
            printBackground: true
        });

    } finally {
        await browser.close();
    }

    return pdf;

};

exports.generarInformeSemana = async ({ guardias }) => {

    const vacio = "No hubo incidencias";


    const guardiasPorDia = {};

    guardias.forEach(g => {


        const fecha = obtenerFecha(g.fecha);

        if (!guardiasPorDia[fecha]) {
            guardiasPorDia[fecha] = [];
        }

        guardiasPorDia[fecha].push(g);
    });

    let diasHtml = "";


    Object.entries(guardiasPorDia).forEach(([fecha, guardiasDia]) => {

        let filas = "";

        guardiasDia.forEach(g => {

            filas += `
                <tr>
                    <td>${formatearHora(g.hora_inicio)} - ${formatearHora(g.hora_fin)}</td>
                    <td>${g.nombre}</td>
                    <td>${g.aula || g.espacio}</td>
                    <td>${g.incidencias || vacio}</td>
                </tr>
            `;

        });

        diasHtml += `
            <section class="dia">

                <h2>${formatearFecha(fecha)}</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Hora</th>
                            <th>Profesor</th>
                            <th>Aula/Espacio</th>
                            <th>Incidencias</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${filas}
                    </tbody>
                </table>

            </section>
        `;
    });

    const htmlPath = path.join(
        __dirname,
        "../templates/guardiasSemana.html"
    );

    let html = fs.readFileSync(htmlPath, "utf8");

    html = html.replace("{{DIAS}}", diasHtml);

    const browser = await puppeteer.launch();

    try {
        const page = await browser.newPage();

        await page.setContent(html, {
            waitUntil: "networkidle0"
        });

        return await page.pdf({
            format: "A4",
            printBackground: true
        });

    } finally {
        await browser.close();
    }

};