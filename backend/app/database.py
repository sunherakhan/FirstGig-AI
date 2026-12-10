"""Database configuration and abstraction layer for FirstGig AI.

Uses SQLite + SQLAlchemy for the working prototype, wrapped behind a
provider/repository abstraction (`DataStoreProvider`) so MongoDB or Firebase
adapters can be swapped in without changing route or service logic.
"""

from __future__ import annotations

import os
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any, Dict, Generator, List, Optional

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv()

BACKEND_DIR = Path(__file__).resolve().parents[1]
DEFAULT_SQLITE_URL = f"sqlite:///{(BACKEND_DIR / 'firstgig.db').as_posix()}"

DATABASE_BACKEND = os.getenv("DATABASE_BACKEND", "sqlite").lower()
DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_SQLITE_URL).strip() or DEFAULT_SQLITE_URL
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Declarative base for SQLAlchemy ORM models."""


def get_db() -> Generator[Session, None, None]:
    """Yield a database session per request and ensure closure."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Database Abstraction Layer (DAL) for future MongoDB / Firebase integration
# ---------------------------------------------------------------------------


class DataStoreProvider(ABC):
    """Abstract repository interface decoupling business logic from storage."""

    @abstractmethod
    def get_by_id(self, entity: str, record_id: int) -> Optional[Any]:
        """Fetch a single record by primary key."""

    @abstractmethod
    def find_one(self, entity: str, **filters: Any) -> Optional[Any]:
        """Fetch the first record matching exact field filters."""

    @abstractmethod
    def list_records(self, entity: str, **filters: Any) -> List[Any]:
        """Return all records matching optional filters."""

    @abstractmethod
    def create(self, instance: Any) -> Any:
        """Persist a new record and return it."""

    @abstractmethod
    def update(self, instance: Any, updates: Dict[str, Any]) -> Any:
        """Apply field updates to an existing record and persist."""

    @abstractmethod
    def delete(self, instance: Any) -> None:
        """Remove a record from storage."""


class SQLAlchemyDataStore(DataStoreProvider):
    """Concrete SQLAlchemy / SQLite implementation of DataStoreProvider."""

    def __init__(self, db: Session, model_registry: Dict[str, Any]) -> None:
        self.db = db
        self.registry = model_registry

    def _model(self, entity: str) -> Any:
        if entity not in self.registry:
            raise ValueError(f"Unknown entity '{entity}' in DataStore registry.")
        return self.registry[entity]

    def get_by_id(self, entity: str, record_id: int) -> Optional[Any]:
        model = self._model(entity)
        return self.db.get(model, record_id)

    def find_one(self, entity: str, **filters: Any) -> Optional[Any]:
        model = self._model(entity)
        return self.db.query(model).filter_by(**filters).first()

    def list_records(self, entity: str, **filters: Any) -> List[Any]:
        model = self._model(entity)
        query = self.db.query(model)
        if filters:
            query = query.filter_by(**filters)
        return query.all()

    def create(self, instance: Any) -> Any:
        self.db.add(instance)
        self.db.commit()
        self.db.refresh(instance)
        return instance

    def update(self, instance: Any, updates: Dict[str, Any]) -> Any:
        for key, value in updates.items():
            if hasattr(instance, key):
                setattr(instance, key, value)
        self.db.commit()
        self.db.refresh(instance)
        return instance

    def delete(self, instance: Any) -> None:
        self.db.delete(instance)
        self.db.commit()


class MongoDBDataStoreAdapter(DataStoreProvider):
    """Adapter contract for future MongoDB (pymongo/motor) integration.

    Set DATABASE_BACKEND=mongodb and implement collection mapping here when
    migrating from SQLite to MongoDB Atlas.
    """

    def __init__(self, connection_uri: str) -> None:
        self.connection_uri = connection_uri

    def get_by_id(self, entity: str, record_id: int) -> Optional[Any]:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")

    def find_one(self, entity: str, **filters: Any) -> Optional[Any]:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")

    def list_records(self, entity: str, **filters: Any) -> List[Any]:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")

    def create(self, instance: Any) -> Any:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")

    def update(self, instance: Any, updates: Dict[str, Any]) -> Any:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")

    def delete(self, instance: Any) -> None:
        raise NotImplementedError("Configure pymongo client to enable MongoDB backend.")


class FirebaseDataStoreAdapter(DataStoreProvider):
    """Adapter contract for future Firebase Firestore integration.

    Set DATABASE_BACKEND=firebase and supply firebase-admin credentials here
    when migrating from SQLite to Cloud Firestore.
    """

    def __init__(self, credentials_path: Optional[str] = None) -> None:
        self.credentials_path = credentials_path

    def get_by_id(self, entity: str, record_id: int) -> Optional[Any]:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")

    def find_one(self, entity: str, **filters: Any) -> Optional[Any]:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")

    def list_records(self, entity: str, **filters: Any) -> List[Any]:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")

    def create(self, instance: Any) -> Any:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")

    def update(self, instance: Any, updates: Dict[str, Any]) -> Any:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")

    def delete(self, instance: Any) -> None:
        raise NotImplementedError("Configure firebase-admin Firestore client to enable Firebase backend.")


def get_datastore(db: Session, model_registry: Dict[str, Any]) -> DataStoreProvider:
    """Factory returning the configured DataStoreProvider implementation."""
    if DATABASE_BACKEND == "mongodb":
        return MongoDBDataStoreAdapter(os.getenv("MONGODB_URI", ""))
    if DATABASE_BACKEND == "firebase":
        return FirebaseDataStoreAdapter(os.getenv("FIREBASE_CREDENTIALS"))
    return SQLAlchemyDataStore(db=db, model_registry=model_registry)
