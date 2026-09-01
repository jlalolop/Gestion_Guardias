require("dotenv").config();
const nodemailer = require("nodemailer");

/*
En este codigo se crean los correos que se mandan a los profesores relacionados con la creacion o modificacion de las guardias

*/

const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    const anyo = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");

    return `${dia}/${mes}/${anyo}`;
};

const formatearHora = (hora) => hora?.slice(0, 5);

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const tramosHorario = {
    '08:15': 'Primera Hora',
    '09:15': 'Segunda Hora',
    '10:15': 'Tercera Hora',
    '11:15': 'Recreo',
    '11:45': 'Cuarta Hora',
    '12:45': 'Quinta Hora',
    '13:45': 'Sexta Hora'
};

const enviarCorreoGuardiaCreate = async (correo, nombre, fecha, horaInicio, horaFin, aula=null, espacio=null) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: correo,
        subject: "Nueva guardia asignada",
        html: `
<div style="
  background:#f4f6f8;
  padding:30px 15px;
  font-family:Arial, Helvetica, sans-serif;
">

  <div style="
    max-width:600px;
    margin:0 auto;
    background:#ffffff;
    border-radius:12px;
    padding:30px;
    box-shadow:0 6px 18px rgba(0,0,0,0.08);
  ">

    <h2 style="
      margin:0 0 10px 0;
      color:#2c3e50;
      font-size:28px;
      text-align:center;
    ">
      Hola, <strong>${nombre}</strong>
    </h2>

    <p style="
      margin:0 0 25px 0;
      color:#555;
      font-size:16px;
      text-align:center;
      line-height:1.5;
    ">
      Se te ha asignado a una guardia
    </p>

    <div style="
      background:#f8f9fa;
      border:1px solid #e5e7eb;
      border-radius:10px;
      padding:20px;
    ">

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Fecha
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${formatearFecha(fecha)}
        </span>
      </div>

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Horario
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${tramosHorario[formatearHora(horaInicio)]}
        </span>
      </div>

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Profesor
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${nombre}
        </span>
      </div>

      <div>
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Lugar
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${aula ? aula : espacio}
        </span>
      </div>

    </div>

    <p style="
      margin-top:25px;
      text-align:center;
      color:#95a5a6;
      font-size:13px;
      line-height:1.4;
    ">
      Este mensaje ha sido generado automáticamente.
    </p>

  </div>
</div>
`
    });
};

const enviarCorreoGuardiaUpdateProfesorAsignado = async (
  correo,
  nombre,
  fecha,
  horaInicio,
  horaFin,
  aula = null,
  espacio = null
) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: correo,
    subject: 'Guardia actualizada',
    html: `
<div style="
  background:#f4f6f8;
  padding:30px 15px;
  font-family:Arial, Helvetica, sans-serif;
">

  <div style="
    max-width:600px;
    margin:0 auto;
    background:#ffffff;
    border-radius:12px;
    padding:30px;
    box-shadow:0 6px 18px rgba(0,0,0,0.08);
  ">

    <h2 style="
      margin:0 0 10px 0;
      color:#2c3e50;
      font-size:28px;
      text-align:center;
    ">
      Hola, <strong>${nombre}</strong>
    </h2>

    <p style="
      margin:0 0 25px 0;
      color:#555;
      font-size:16px;
      text-align:center;
      line-height:1.5;
    ">
      Se ha actualizado una guardia a la que estabas asignado
      o se te ha asignado al modificarse.
    </p>

    <div style="
      background:#f8f9fa;
      border:1px solid #e5e7eb;
      border-radius:10px;
      padding:20px;
    ">

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Fecha
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${formatearFecha(fecha)}
        </span>
      </div>

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Horario
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${tramosHorario[formatearHora(horaInicio)]}
        </span>
      </div>

      <div style="margin-bottom:14px;">
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Profesor
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${nombre}
        </span>
      </div>

      <div>
        <span style="
          display:block;
          font-size:13px;
          color:#7f8c8d;
          margin-bottom:4px;
        ">
          Lugar
        </span>

        <span style="
          font-size:16px;
          color:#2c3e50;
          font-weight:bold;
        ">
          ${aula ? aula : espacio}
        </span>
      </div>

    </div>

    <p style="
      margin-top:25px;
      text-align:center;
      color:#95a5a6;
      font-size:13px;
      line-height:1.4;
    ">
      Este mensaje ha sido generado automáticamente.
    </p>

  </div>
</div>
`
  });
};

const enviarCorreoGuardiaUpdateProfesorAnterior = async(correo, nombre, fecha, horaInicio, horaFin, aula=null, espacio=null) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: correo,
        subject: 'Has sido desasignado de una guardia',
        html: `
        <h2>Hola, <strong>${nombre}</strong></h2>
        <p>Se te ha desasignado de una guardia con <strong>fecha</strong>: ${formatearFecha(fecha)}, <strong>Hora</strong>: ${tramosHorario[formatearHora(horaInicio)]}, <strong>lugar</strong> ${aula ? aula : espacio}</p>
        `
    });
};



module.exports = { enviarCorreoGuardiaCreate, enviarCorreoGuardiaUpdateProfesorAsignado, enviarCorreoGuardiaUpdateProfesorAnterior };