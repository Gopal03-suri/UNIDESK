import { Department } from './model.js';

export const listDepartments = async (req, res, next) => {
  try {
    const filter = req.query.program ? { program: req.query.program } : {};
    const query = Department.find(filter).sort('program name');
    if (req.query.program) query.select('_id name program');
    const departments = await query;
    res.json({ departments });
  } catch (err) {
    next(err);
  }
};
