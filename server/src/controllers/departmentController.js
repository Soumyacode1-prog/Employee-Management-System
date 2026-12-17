const model = require('../models/departmentModel');
exports.list = async (req, res, next) => { try { res.json(await model.findMany()); } catch (e) { next(e); } };
exports.create = async (req, res, next) => { try { res.status(201).json(await model.create(req.body)); } catch (e) { res.status(400).json({ error: e.message }); } };
exports.update = async (req, res, next) => { try { res.json(await model.update(req.params.id, req.body)); } catch (e) { res.status(400).json({ error: e.message }); } };
exports.remove = async (req, res, next) => { try { await model.remove(req.params.id); res.json({ message: 'Department deleted' }); } catch (e) { res.status(400).json({ error: e.message }); } };
exports.employees = async (req, res, next) => { try { res.json(await model.employees(req.params.id)); } catch (e) { next(e); } };
