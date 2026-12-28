from firebase_admin import firestore


def collection(name: str):
    return firestore.client().collection(name)


def query(name: str, **queries):
    ref = collection(name)
    for field, value in queries.items():
        ref = ref.where(field, "==", value)
    return ref


def count(ref) -> int:
    return ref.count().get()[0][0].value


def doc(*path: str):
    return firestore.client().document(*path)


def get(*path: str):
    return doc(*path).get()


def bulk_writer():
    return firestore.client().bulk_writer()


def get_many(name: str, ids: list[str]):
    return firestore.client().get_all([doc(name, id) for id in ids]) if ids else []
