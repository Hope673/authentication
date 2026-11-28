const User = require('../models/User')
const getAllUser = async (res, req) => {
    const user = await User.find()
    if (!user.length) {
        return res.status(200).json({message: "There is no User"})
    }
    res.json(user)
}

const deleteAUser = async (req, res) => {
    if (!req.body?.id) {
        return res.status(400).json({message: 'User Id is required'})
    }
    const getUser = await User.findOne({_id: req.body.id}).exec()
    if (!getUser) {
        return res.status(404).json({ 'message': `No user matches ID ${req.body.id}` })
    }
    const result = await User.deleteOne(getUser)
    res.status(200).json(result)
}

module.exports ={ getAllUser, deleteAUser}