const express = require('express')
const router = express.Router()
const { getAllUser, deleteAUser } = require('../../controllers/usersControllers')
const ROLE_LIST = require('../../config/roles_list')
const verifyRoles = require('../../middleware/verifyRoles')

router.route('/')
    .get(verifyRoles(ROLE_LIST.Admin), getAllUser)
    .delete(verifyRoles(ROLE_LIST.Admin), deleteAUser)

module.exports = router