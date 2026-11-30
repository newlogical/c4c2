"""Party Mode against a slow, realistic (live) amp: polls and quick taps must not undo each other."""
import asyncio
import os
import time
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
import listen

AMP = {}


def fake_batch(host, ops, read_zones):
    time.sleep(0.6)  # a real WS66i takes a while per session
    for z, ch in ops:
        AMP[z].update({k: v for k, v in ch.items()})
    return {z: dict(AMP[z]) for z in {z for z, _ in ops} | set(read_zones)}


async def setup():
    db = AsyncIOMotorClient(os.environ["MONGO_URL"])["party_race_test_db"]
    await db.listen.delete_many({})
    await db.system.delete_many({})
    await db.system.insert_one({"key": "race", "config": {"amp": {"live": True, "host": "fake"}}, "command_log": []})
    listen.D.update(db=db, state_key="race", log_limit=50)
    listen._run_batch = fake_batch
    listen._amp_lock, listen._cmd_lock = asyncio.Lock(), asyncio.Lock()
    for z, inp in {1: 1, 2: 5, 3: 2, 4: 6, 5: 1, 6: 1}.items():
        AMP[z] = {"power": True, "input": inp, "volume": 30 + z, "mute": False}
    return db


def run(coro):
    async def go():
        db = await setup()
        try:
            return await coro()
        finally:
            await db.client.drop_database("party_race_test_db")
    return asyncio.run(go())


def test_poll_during_party_on_does_not_switch_it_off():
    async def go():
        await asyncio.gather(listen.get_listen(), listen.set_party(listen.PartyReq(active=True)))
        await listen.get_listen()
        return await listen.load()
    doc = run(go)
    assert doc["party"]["active"] is True
    assert all(AMP[z]["input"] == 3 for z in (1, 2, 3, 4))


def test_quick_taps_on_two_rooms_both_count():
    async def go():
        await listen.set_party(listen.PartyReq(active=True))
        await listen.set_party_room("office", listen.PartyRoomReq(join=False))
        await listen.set_party_room("bathroom", listen.PartyRoomReq(join=False))
        await asyncio.gather(listen.set_party_room("office", listen.PartyRoomReq(join=True)),
                             listen.set_party_room("bathroom", listen.PartyRoomReq(join=True)),
                             listen.get_listen())
        return await listen.load()
    doc = run(go)
    assert set(doc["party"]["rooms"]) == {"living", "office", "master", "bathroom"}
    assert AMP[2]["input"] == 3 and AMP[4]["input"] == 3


def test_party_off_restores_every_room():
    async def go():
        await listen.set_party(listen.PartyReq(active=True))
        await listen.party_master(listen.PartyMasterReq(delta=5))
        await asyncio.gather(listen.set_party(listen.PartyReq(active=False)), listen.get_listen())
        return await listen.load()
    doc = run(go)
    assert doc["party"]["active"] is False
    assert [AMP[z]["input"] for z in (1, 2, 3, 4)] == [1, 5, 2, 6]
    assert [AMP[z]["volume"] for z in (1, 2, 3, 4)] == [31, 32, 33, 34]
