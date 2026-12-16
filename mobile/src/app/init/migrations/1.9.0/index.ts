import { deleteField } from "@react-native-firebase/firestore";

import { API_COLLECTIONS } from "@/services/api/constants";
import { getDocument } from "@/services/api/get";
import { updateDocument } from "@/services/api/update";
import { savePrivateUserData } from "@/services/firebase/user";

const PUBLIC_USER_FIELDS = [
  "id",
  "uid",
  "name",
  "firstName",
  "lastName",
  "searchName",
  "username",
  "profilePictureHash"
];

export async function moveUserDataToPrivate(userId: string) {
  const user = await getDocument(API_COLLECTIONS.USER, userId);
  if (!user) {
    return;
  }

  const privateKeys = Object.keys(user).filter(
    (key) => !PUBLIC_USER_FIELDS.includes(key)
  );
  if (privateKeys.length === 0) {
    return;
  }

  await savePrivateUserData(
    userId,
    Object.fromEntries(privateKeys.map((key) => [key, user[key]]))
  );
  await updateDocument(
    Object.fromEntries(privateKeys.map((key) => [key, deleteField()])),
    API_COLLECTIONS.USER,
    userId
  );
}
