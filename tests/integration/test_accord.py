from gltest import get_contract_factory, create_account
from gltest.assertions import tx_execution_succeeded

VERDICTS = ("ACCORD", "IMPASSE")


def test_convene_consensus():
    factory = get_contract_factory("Accord")
    contract = factory.deploy(args=[])  # deployer becomes the host / seat 0

    # The host founds a table and takes seat 0 (deterministic write, no LLM).
    rc = contract.found_table(
        args=[
            "Shared courtyard renovation",
            "Two neighbouring households share one courtyard and must agree how to renovate it within a single modest budget.",
            "The Garden Family",
            "We want a green courtyard with planters, a small tree, and quiet space for reading in the afternoon.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc)

    listing = contract.get_tables(args=[0]).call()
    assert len(listing) == 1
    table_id = listing[0]["id"]
    assert listing[0]["status"] == "OPEN"
    assert len(listing[0]["seats"]) == 1

    # A second, distinct party joins and seats their own interests.
    second = create_account()
    rc2 = contract.connect(second).join_table(
        args=[
            table_id,
            "The Workshop Family",
            "We need durable paved floor and room for a workbench and bicycle storage, with as little maintenance as possible.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc2)

    joined = contract.get_table(args=[table_id]).call()
    assert len(joined["seats"]) == 2

    # The AI consensus write: the Mediator synthesizes one compromise across both
    # seats. Validators must agree on the verdict exactly and on the average
    # satisfaction within tolerance; the table is then sealed deterministically.
    rc3 = contract.convene(args=[table_id]).transact()
    assert tx_execution_succeeded(rc3)

    final = contract.get_table(args=[table_id]).call()
    assert final["status"] in ("SEALED", "IMPASSE")
    assert final["verdict"] in VERDICTS
    assert (final["status"] == "SEALED") == (final["verdict"] == "ACCORD")
    assert len(final["satisfaction"]) == 2
    for entry in final["satisfaction"]:
        assert 0 <= int(entry["score"]) <= 100
    assert len(str(final["proposal"])) > 0

    print("CONVENE VERDICT OBSERVED:", final["verdict"])
    for i, entry in enumerate(final["satisfaction"]):
        print(f"  seat {i + 1} satisfaction:", int(entry["score"]))

    stats = contract.get_stats(args=[]).call()
    assert int(stats["tables"]) == 1
