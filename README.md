# RadEval Platform

A clinical feedback interface for radiological evaluations, designed for radiologists to review and compare model-generated reports.

![Admin Demo](demonstration/admin_usage.gif)
![Annotator Demo](demonstration/user_usage.gif)
## Getting Started

### Prerequisites
- Docker and Docker Compose installed on your system.

### Execution
To build and start the application, run the following command in the project root:

```bash
docker compose up --build
```

The application will be available at:
- **Frontend**: `http://localhost:8080`
- **Backend API**: `http://localhost:8000`

## Access Control

The platform uses a predefined list of allowed usernames. Only registered users can access the interface.

### Initial Allowed Users
- `admin` (Administrator)
- `apple`
- `kapibara`
- `capybara`
- `cupcake`
- `new_user`

## User Roles

### Annotator (Regular User)
- **Worklist**: View and complete assigned radiological evaluation tasks.
- **Dashboard**: View personal performance metrics and completion rates.
- **Submission**: Evaluate model responses and provide clinical feedback.

### Administrator (`admin`)
The `admin` user has elevated privileges to oversee the evaluation process:

1. **Global Analytics**: The Dashboard displays aggregated statistics across all users by default.
2. **User Filtering**: Admin can select a specific annotator from a dropdown in the Dashboard to view their individual statistics.
3. **User Management**: Admin can add new annotators to the database directly from the Dashboard. These users will be able to log in immediately after being added.
4. **Disagreement View**: Access to a dedicated section to review cases where multiple annotators provided conflicting feedback, facilitating consensus building.

## Credits & Acknowledgements

### Images
All medical images are sourced from [Radiopaedia.org](https://radiopaedia.org/), a collaborative radiology reference resource.

### Development Tools
This project was built with the assistance of the following AI-powered tools:

- **[Antigravity](https://antigravity.google/)** — used for code generation and development support
- **[Lovable](https://lovable.dev/)** — used for UI/frontend scaffolding and rapid prototyping