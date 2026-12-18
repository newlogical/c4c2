"""TV sound choice (Speakers / TV speakers / Both) against a fake live Sony + slow amp."""
import asyncio
from tests.test_party_live_race import AMP, run
import listen
import drivers

TV = {"tv_living": "audioSystem", "tv_master": "audioSystem"}


class FakeSony:
    def __init__(self, no_both=False):
        self.no_both = no_both

    def get_output(self, conn):
        return TV[conn["id"]]

    def set_output(self, conn, value="audioSystem"):
        if not (self.no_both and value == "speaker_hdmi"):
            TV[conn["id"]] = value


def patch(no_both=False):
    TV.update({"tv_living": "audioSystem", "tv_master": "audioSystem"})
    drivers.tv = FakeSony(no_both)

    async def fake_tv(tv_id):
        return {"id": tv_id, "live": True}, tv_id
    listen._tv = fake_tv
    listen.ARC_TRIES = 1


def test_tv_speakers_turns_room_off_and_stays_after_picking_tv():
    patch()

    async def go():
        await listen.set_tv_sound("living", listen.TvSoundReq(mode="tv"))
        assert TV["tv_living"] == "speaker" and AMP[1]["power"] is False
        await listen.set_room("living", listen.RoomReq(label="TV"))
        await asyncio.sleep(0.2)
        return listen.view(await listen.load())
    v = run(go)
    assert TV["tv_living"] == "speaker"  # not forced back to ARC
    assert v["tv_sound"]["tv_living"] == "tv"


def test_back_to_speakers_and_both():
    patch()

    async def go():
        await listen.set_tv_sound("master", listen.TvSoundReq(mode="tv"))
        await listen.set_tv_sound("master", listen.TvSoundReq(mode="both"))
        assert TV["tv_master"] == "speaker_hdmi" and AMP[3]["power"] is True and AMP[3]["input"] == 2
        await listen.set_tv_sound("master", listen.TvSoundReq(mode="system"))
        return TV["tv_master"]
    assert run(go) == "audioSystem"


def test_both_unsupported_gives_clear_error():
    patch(no_both=True)

    async def go():
        try:
            await listen.set_tv_sound("living", listen.TvSoundReq(mode="both"))
        except listen.HTTPException as e:
            return e.detail, (await listen.load())["tv_sound"]
    detail, saved = run(go)
    assert "may not offer" in detail and "tv_living" not in saved


def test_office_has_no_tv_sound_choice_and_new_sources():
    patch()

    async def go():
        try:
            await listen.set_tv_sound("office", listen.TvSoundReq(mode="tv"))
        except listen.HTTPException as e:
            return e.status_code, listen.view(await listen.load())
    code, v = run(go)
    assert code == 400
    rooms = {r["id"]: [s["label"] for s in r["sources"]] for r in v["rooms"]}
    assert "Living Room TV" in rooms["office"] and "Living Room TV" in rooms["master"]
