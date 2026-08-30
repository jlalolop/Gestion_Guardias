const guardiasModel = require("../models/guardiasModel");
const pdfService = require("../services/pdfService");
const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${day}-${month}-${year}`;
};

exports.generarInformeDia = async (req, res) => {
    try {

        const { fecha } = req.query;

        console.log(fecha);

        const guardias = await guardiasModel.obtenerGuardiasDia(fecha);

        const pdf = await pdfService.generarInformeDia({
            fecha,
            guardias
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename=informe-${formatearFecha(fecha)}.pdf`
        });

        res.send(pdf);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error al generar el informe."
        });
    }
};

exports.generarInformeIntervalo = async (req, res) => {
    try {

        const { fechaInicio, fechaFin } = req.query;

        if (!fechaInicio || !fechaFin) {
            return res.status(400).json({
                message: "Las fechas no llegan."
            })
        }

        const guardias = await guardiasModel.obtenerGuardiasPorSemanaMes(fechaInicio, fechaFin);

        const pdf = await pdfService.generarInformeSemana({
            guardias
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="informe-${formatearFecha(fechaInicio)}-${formatearFecha(fechaFin)}.pdf"`
        });

        res.send(pdf);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Error al generar el informe."
        });
    }
};