"""Initial migration with all models

Revision ID: d17e2df60ce9
Revises: 
Create Date: 2026-11-22 14:21:16.742315

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
from geoalchemy2 import Geometry

# revision identifiers, used by Alembic.
revision: str = 'd17e2df60ce9'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create users table
    op.create_table('users',
        sa.Column('id', sa.String(), nullable=False, server_default=sa.text("gen_random_uuid()")),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('username', sa.String(length=100), nullable=True),
        sa.Column('full_name', sa.String(length=255), nullable=True),
        sa.Column('role', postgresql.ENUM('user', 'operator', 'admin', 'emergency_service', name='userrole'), nullable=False),
        sa.Column('phone', sa.String(length=50), nullable=True),
        sa.Column('verified', sa.Boolean(), nullable=False),
        sa.Column('default_location', sa.String(), nullable=True),
        sa.Column('avatar_url', sa.String(length=500), nullable=True),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('total_incidents_reported', sa.Integer(), nullable=False),
        sa.Column('total_incidents_confirmed', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('last_login', sa.DateTime(timezone=True), nullable=True),
        sa.Column('settings', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email'),
        sa.UniqueConstraint('username')
    )
    op.create_index('ix_users_email', 'users', ['email'], unique=True)
    op.create_index('ix_users_id', 'users', ['id'], unique=False)

    # Create incidents table with PostGIS geometry
    op.create_table('incidents',
        sa.Column('id', sa.String(), nullable=False, server_default=sa.text("gen_random_uuid()")),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('incident_type', sa.String(length=100), nullable=False),
        sa.Column('priority', postgresql.ENUM('critical', 'high', 'medium', 'low', name='incidentpriority'), nullable=False),
        sa.Column('status', postgresql.ENUM('pending', 'confirmed', 'investigating', 'resolved', 'closed', name='incidentstatus'), nullable=False),
        sa.Column('location', Geometry(geometry_type='POINT', srid=4326), nullable=False),
        sa.Column('address', sa.String(length=500), nullable=True),
        sa.Column('confirmed_by', sa.String(), nullable=True),
        sa.Column('confirmed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('ai_priority', sa.String(length=50), nullable=True),
        sa.Column('ai_category', sa.String(length=100), nullable=True),
        sa.Column('ai_confidence', sa.Integer(), nullable=True),
        sa.Column('created_by', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('tags', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('extra_data', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(['confirmed_by'], ['users.id']),
        sa.ForeignKeyConstraint(['created_by'], ['users.id']),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_incidents_confirmed_by', 'incidents', ['confirmed_by'], unique=False)
    op.create_index('ix_incidents_created_by', 'incidents', ['created_by'], unique=False)
    op.create_index('ix_incidents_id', 'incidents', ['id'], unique=False)
    op.create_index('ix_incidents_incident_type', 'incidents', ['incident_type'], unique=False)
    op.create_index('ix_incidents_priority', 'incidents', ['priority'], unique=False)
    op.create_index('ix_incidents_status', 'incidents', ['status'], unique=False)

    # Create reports table
    op.create_table('reports',
        sa.Column('id', sa.String(), nullable=False, server_default=sa.text("gen_random_uuid()")),
        sa.Column('incident_id', sa.String(), nullable=False),
        sa.Column('reporter_id', sa.String(), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('images', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('videos', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('audio', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('location', sa.String(), nullable=True),
        sa.Column('coordinates', sa.String(), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('verified', sa.Boolean(), nullable=False),
        sa.Column('verified_by', sa.String(), nullable=True),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('ai_confidence', sa.Integer(), nullable=True),
        sa.Column('ai_sentiment', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('extra_data', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(['incident_id'], ['incidents.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['reporter_id'], ['users.id']),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_reports_id', 'reports', ['id'], unique=False)
    op.create_index('ix_reports_incident_id', 'reports', ['incident_id'], unique=False)
    op.create_index('ix_reports_reporter_id', 'reports', ['reporter_id'], unique=False)

    # Create sync_queue_items table
    op.create_table('sync_queue_items',
        sa.Column('id', sa.String(), nullable=False, server_default=sa.text("gen_random_uuid()")),
        sa.Column('record_type', sa.String(length=50), nullable=False),
        sa.Column('record_id', sa.String(), nullable=False),
        sa.Column('operation', postgresql.ENUM('CREATE', 'UPDATE', 'DELETE', 'SYNCHRONIZE', name='syncoperation'), nullable=False),
        sa.Column('payload', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('status', postgresql.ENUM('PENDING', 'SYNCING', 'COMPLETED', 'FAILED', 'SKIPPED', name='syncstatus'), nullable=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('retry_count', sa.Integer(), nullable=False),
        sa.Column('max_retries', sa.Integer(), nullable=False, server_default=sa.text("3")),
        sa.Column('local_version', sa.Integer(), nullable=False),
        sa.Column('server_version', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_sync_queue_items_id', 'sync_queue_items', ['id'], unique=False)
    op.create_index('ix_sync_queue_items_record_type', 'sync_queue_items', ['record_type'], unique=False)
    op.create_index('ix_sync_queue_items_status', 'sync_queue_items', ['status'], unique=False)


def downgrade() -> None:
    op.drop_table('sync_queue_items')
    op.drop_table('reports')
    op.drop_table('incidents')
    op.drop_table('users')
    # Drop enums
    op.execute("DROP TYPE IF EXISTS userrole")
    op.execute("DROP TYPE IF EXISTS incidentpriority")
    op.execute("DROP TYPE IF EXISTS incidentstatus")
    op.execute("DROP TYPE IF EXISTS syncoperation")
    op.execute("DROP TYPE IF EXISTS syncstatus")
