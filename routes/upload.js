var express = require('express');
var router = express.Router();
let { uploadImage, uploadExcel } = require('../utils/uploadHandler');
let path = require('path');
let excelJS = require('exceljs');
let fs = require('fs');
let UserModel = require('../schemas/users');
let CartModel = require('../schemas/cart');
let RoleModel = require('../schemas/role');
let mongoose = require('mongoose');
let slugify = require('slugify');
let crypto = require('crypto');
let mailHandler = require('../utils/sendMailHandler');

router.post('/single', uploadImage.single('file'), function (req, res, next) {
    if (!req.file) {
        res.status(404).send({
            message: 'file upload rong',
        });
    } else {
        res.send(req.file.path);
    }
});
router.post('/multiple', uploadImage.array('files'), function (req, res, next) {
    if (!req.files) {
        res.status(404).send({
            message: 'file upload rong',
        });
    } else {
        let data = req.body;
        console.log(data);
        let result = req.files.map((f) => {
            return {
                filename: f.filename,
                path: f.path,
                size: f.size,
            };
        });
        res.send(result);
    }
});
router.get('/:filename', function (req, res, next) {
    let fileName = req.params.filename;
    let pathFile = path.join(__dirname, '../uploads', fileName);
    res.sendFile(pathFile);
});

router.post('/excel', uploadExcel.single('file'), async function (req, res, next) {
    if (!req.file) {
        res.status(404).send({
            message: 'file upload rong',
        });
    } else {
        //workbook->worksheet-row/column->cell
        let pathFile = path.join(__dirname, '../uploads', req.file.filename);
        let workbook = new excelJS.Workbook();
        await workbook.xlsx.readFile(pathFile);
        let worksheet = workbook.worksheets[0];
        let users = await UserModel.find({});
        let getUser = users.map((u) => u.username);
        let getEmail = users.map((u) => u.email);
        let result = [];
        let errors = [];
        for (let index = 2; index <= worksheet.rowCount; index++) {
            let errorRow = [];
            const row = worksheet.getRow(index);
            let username = row.getCell(1).value; //unique
            let email = row.getCell(2).value;
            let userRole = await roleModel.findOne({ name: 'user' });
            //validate
            if (getUser.includes(title)) {
                errorRow.push('username da ton tai');
            }
            if (getEmail.includes(sku)) {
                errorRow.push('email da ton tai');
            }
            if (errorRow.length > 0) {
                result.push({ success: false, data: errorRow });
                continue;
            } else {
                let session = await mongoose.startSession();
                session.startTransaction();
                try {
                    let newObj = new userModel({
                        username: username,
                        password: crypto.randomBytes(8).toString('hex'),
                        email: email,
                        role: userRole._id,
                        sesion,
                    });

                    let newUser = await newObj.save({ session });

                    await session.commitTransaction();
                    await session.endSession();

                    let newCart = new cartModel({
                        user: newUser._id,
                    });
                    await newCart.save({ session });

                    await session.commitTransaction();
                    await session.endSession();

                    await mailHandler.sendPasswordMail(email, username, password);
                    result.push({ success: true, username: username });
                } catch (error) {
                    await session.abortTransaction();
                    await session.endSession();
                    errors.push({ username: username, message: error.message });
                }
            }
        }
        result = result.map(function (e, index) {
            if (e.success) {
                return index + 1 + ': ' + e.data.product.title;
            } else {
                return index + 1 + ': ' + e.data;
            }
        });
        res.send(result);
        fs.unlinkSync(pathFile);
    }
});

module.exports = router;
