import mongoose from 'mongoose';

mongoose.Promise = global.Promise;

const questionSchema = new mongoose.Schema({
    questionText: { type: String },
    htmlName: { type: String },
    answers: {
        answerOneText: { type: String },
        answerTwoText: { type: String },
        answerThreeText: { type: String },
        answerFourText: { type: String }
    }
}, {
  methods: {
    serialize() {
    return {
        id: this._id,
        questionText: this.questionText,
        htmlName: this.htmlName,
        answers: {
            answerOneText: this.answers?.answerOneText,
            answerTwoText: this.answers?.answerTwoText,
            answerThreeText: this.answers?.answerThreeText,
            answerFourText: this.answers?.answerFourText
        }
    };
    },
  },
});


const Question = mongoose.model('Question', questionSchema);

type QuestionDocument = InstanceType<typeof Question>;

export { Question };
export type { QuestionDocument };



