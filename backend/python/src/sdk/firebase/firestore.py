from firebase_admin import firestore


def query(collection: str, **queries):
    collection_ref = firestore.client().collection(collection)
    for field, value in queries.items():
        collection_ref = collection_ref.where(field, "==", value)
    return collection_ref


def doc(*path: str):
    return firestore.client().document(*path)


def get(*path: str):
    return doc(*path).get()
