import express from 'express';
const router = express.Router();

import { ProjectTeamMember } from '../models/projectTeamMember.model.ts';

// GET /api/projectteammembers/
router.get('/', (req, res) => {
  ProjectTeamMember.find()
    .populate('userId')
    .then((teamMembers) => {
      return res.status(200).send(teamMembers);
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
});

router.get('/:id', (req, res) => {
  ProjectTeamMember.find({ projectId: req.params.id })
    .populate('userId')
    .then((teamMembers) => {
      return res.status(200).send(teamMembers);
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
});

router.get('/project/:id/:userId', (req, res) => {
  ProjectTeamMember.find({
    projectId: req.params.id,
    userId: req.params.userId,
  })
    .populate('userId')
    .then((teamMember) => {
      if (!teamMember || teamMember.length === 0) {
        return res.sendStatus(400);
      } else {
        return res.status(200).send(teamMember);
      }
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
});

router.get('/projectowner/:id', (req, res) => {
  const id = req.params.id;

  ProjectTeamMember.findOne({ userId: id })
    .populate('userId')
    .populate('projectId')
    .then((teamMember) => {
      if (!teamMember) throw new TypeError(`No team member for user ${id}`);
      teamMember.vrmsProjectAdmin === true
        ? res.status(200).send(teamMember)
        : res.status(200).send(false);
    })
    .catch((err) => {
      res.status(400).send(err);
    });
});

router.post('/', (req, res) => {
  ProjectTeamMember.create(req.body)
    .then((teamMember) => {
      return res.status(201).send(teamMember);
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
});

router.patch('/:id', (req, res) => {
  ProjectTeamMember.findByIdAndUpdate(req.params.id, req.body)
    .then((edit) => res.json(edit))
    .catch(() => res.sendStatus(400));
  // };
});

export default router;
