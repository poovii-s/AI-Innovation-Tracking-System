from typing import Literal
from pydantic import BaseModel, Field

RoleName = Literal[
    'Super Admin',
    'Innovation Manager',
    'Tower Lead',
    'Employee',
    'Project Manager',
    'Management',
]

PriorityLevel = Literal['Low', 'Medium', 'High']
ChannelName = Literal['WhatsApp', 'Email', 'Phone Call', 'Manager Alert']


class LoginRequest(BaseModel):
    email: str
    password: str


class InnovationCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20)
    problemStatement: str = Field(min_length=20)
    proposedSolution: str = Field(min_length=20)
    expectedBenefits: str = Field(min_length=10)
    tower: str = Field(min_length=2)
    priority: PriorityLevel = 'Medium'
    submissionDate: str | None = None


class InnovationResubmit(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20)
    problemStatement: str = Field(min_length=20)
    proposedSolution: str = Field(min_length=20)
    expectedBenefits: str = Field(min_length=10)
    tower: str = Field(min_length=2)
    priority: PriorityLevel = 'Medium'


class InnovationReviewRequest(BaseModel):
    action: Literal['approve', 'reject', 'modify']
    note: str = ''


class AssignmentCreate(BaseModel):
    innovationId: str
    assignedToId: str
    targetDate: str
    notes: str = ''
    assignedDate: str | None = None


class ReassignRequest(BaseModel):
    assignedToId: str
    targetDate: str
    notes: str = ''


class ProgressCreate(BaseModel):
    assignmentId: str
    innovationId: str
    progress: int = Field(ge=0, le=100)
    status: Literal['In Progress', 'Pending Final Review', 'Completed', 'Overdue']
    comment: str = Field(min_length=10)


class CompletionReviewRequest(BaseModel):
    action: Literal['approve', 'rework']
    note: str = ''


class ExtensionRequestCreate(BaseModel):
    requestedTargetDate: str
    reason: str = Field(min_length=10, max_length=1000)


class ExtensionReviewRequest(BaseModel):
    action: Literal['approve', 'reject']
    comments: str = ''


class UserCreate(BaseModel):
    name: str = Field(min_length=3, max_length=150)
    email: str
    role: RoleName
    tower: str
    active: bool = True
    password: str | None = None


class UserUpdate(BaseModel):
    name: str | None = None
    email: str | None = None
    role: RoleName | None = None
    tower: str | None = None
    active: bool | None = None


class TowerCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class ReminderRuleUpdate(BaseModel):
    day: int | None = Field(default=None, ge=1, le=90)
    enabled: bool | None = None
