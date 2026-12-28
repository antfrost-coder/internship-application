/**
 * CV file (SCRUM-18). Kept in its own collection so that listing students
 * never loads the PDF files. One CV per student: a new upload replaces it.
 */
import mongoose from 'mongoose'
import { schemaOptions } from './plugins.js'

const cvSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, unique: true },
    fileName: { type: String, required: true },
    data: { type: Buffer, required: true }
  },
  schemaOptions
)

export default mongoose.model('Cv', cvSchema, 'cvs')
