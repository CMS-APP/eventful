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

export async function copyUserDataToPrivate(userId: string) {
  const user = await getDocument(API_COLLECTIONS.USER, userId);
  if (!user) {
    return;
  }

  const privateData = Object.fromEntries(
    Object.entries(user).filter(([key]) => !PUBLIC_USER_FIELDS.includes(key))
  );
  await savePrivateUserData(userId, privateData);
  await updateDocument(
    { pushTokens: deleteField() },
    API_COLLECTIONS.USER,
    userId
  );
}
