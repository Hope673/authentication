const express = require('express')
const router = express.Router()
const employeesControllers = require('../../controllers/employeesController')
const ROLE_LIST = require('../../config/roles_list')
const verifyRoles = require('../../middleware/verifyRoles')

router.route('/')
    .get(employeesControllers.getAllEmployee)
    .post(verifyRoles(ROLE_LIST.Admin, ROLE_LIST.Editor), employeesControllers.createNewEmployee)
    .put(verifyRoles(ROLE_LIST.Admin, ROLE_LIST.Editor), employeesControllers.updateEmployee)
    .delete(verifyRoles(ROLE_LIST.Admin), employeesControllers.deleteEmployee)

router.route('/:id')
    .get(employeesControllers.getEmployee)
module.exports = router