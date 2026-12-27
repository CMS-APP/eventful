from src.sdk.gallery import get_gallery_info
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("GET")
def handle_gallery_info_request(body):
    if (gallery := get_gallery_info(body["userId"], body["eventHash"])) is None:
        return response("Gallery not found", status=404)

    return response(gallery, 200)
