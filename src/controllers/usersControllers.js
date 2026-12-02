const User = require('../models/User')
const getAllUser = async (req, res, next) => {
    try {
        const users = await User.find().select('username _id').lean();

        if (!users.length) {
            return res.status(200).json({ users: [], message: 'There is no User' });
        }

        return res.status(200).json(users);
    } catch (err) {
        next(err);
    }
};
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