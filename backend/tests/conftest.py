"""Tests use a throwaway in-memory database, never the one in .env."""
import sys
import types
from pathlib import Path

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

fake = types.ModuleType("database")
fake.engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
fake.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=fake.engine)
fake.Base = declarative_base()


def get_db():
    db = fake.SessionLocal()
    try:
        yield db
    finally:
        db.close()


fake.get_db = get_db
sys.modules["database"] = fake


@pytest.fixture
def client():
    from fastapi.testclient import TestClient
    import main
    fake.Base.metadata.drop_all(fake.engine)
    fake.Base.metadata.create_all(fake.engine)
    return TestClient(main.app)
