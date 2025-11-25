import { db } from "./firebase";
import { setDoc, doc } from "firebase/firestore";
import { questionsData } from "./data/questions";

export const uploadQuestionsToFirestore = async () => {
  for (const item of questionsData) {
    const id = item.name.toLowerCase().replace(/ /g, "_");
    await setDoc(doc(db, "questions", id), item);
    console.log("Uploaded:", id);
  }
};