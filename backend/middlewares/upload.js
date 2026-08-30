const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();
/*
En este codigo tenemos los metodos para comprobar que el archivo subimos es .csv o .xlsx cuando importamos un profesor
 */
const fileFilter = (req, file, cb) => {

    const extension = path.extname(file.originalname).toLowerCase();

    if (extension === ".csv" ||
        extension === ".xls" ||
        extension === ".xlsx") {

        cb(null, true);

    } else {

        cb(new Error("Solo se permiten archivos CSV o Excel"), false);

    }
};

const upload = multer({
    storage,
    fileFilter
});

module.exports = upload;