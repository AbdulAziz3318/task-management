
import { useEffect, useState } from "react";
import {
  useNavigate,
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { apiRequest } from "../services/api";

function TaskForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Task fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");

  // Project selection
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(
    searchParams.get("projectId") || ""
  );
  const [projectLoading, setProjectLoading] = useState(true);

  // Form states
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch available projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await apiRequest("/projects");
        setProjects(data.projects || []);
      } catch (err) {
        setError(err.message || "Unable to load projects");
      } finally {
        setProjectLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Fetch existing task when editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchTask = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(`/tasks/${id}`);
        const task = data.task || data;

        setTitle(task.title || "");
        setDescription(task.description || "");
        setStatus(task.status || "pending");

        // Support populated project object or project ID
        const selectedProject =
          typeof task.project === "object" && task.project !== null
            ? task.project._id
            : task.project;

        setProjectId(selectedProject || "");
      } catch (err) {
        setError(err.message || "Unable to load task");
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, isEditing]);

  // Submit task
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please enter both title and description");
      return;
    }

    try {
      setSaving(true);

      const taskData = {
        title: title.trim(),
        description: description.trim(),
        status,
        projectId: projectId || null,
      };

      if (isEditing) {
        await apiRequest(`/tasks/${id}`, {
          method: "PUT",
          body: JSON.stringify(taskData),
        });

        alert("Task updated successfully!");
      } else {
        await apiRequest("/tasks", {
          method: "POST",
          body: JSON.stringify(taskData),
        });

        alert("Task created successfully!");
      }

      // Return to the selected project's details page
      if (projectId) {
        navigate(`/projects/${projectId}`);
      } else {
        navigate("/tasks");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="form-page">Loading task...</div>;
  }

  return (
    <div className="form-page">
      <form className="task-form" onSubmit={handleSubmit}>
        <h1>{isEditing ? "Edit Task" : "Create New Task"}</h1>

        <p>
          {isEditing
            ? "Update your task details."
            : "Add a new task to your task manager."}
        </p>

        {error && <p className="error">{error}</p>}

        {/* Task Title */}
        <label htmlFor="task-title">Task Title</label>
        <input
          id="task-title"
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          required
        />

        {/* Description */}
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          placeholder="Enter task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          rows={5}
          required
        />

        {/* Task Status */}
        <label htmlFor="task-status">Task Status</label>
        <select
          id="task-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        {/* Project Selection */}
        <label htmlFor="task-project">Assign to Project</label>
        <select
          id="task-project"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          disabled={projectLoading}
        >
          <option value="">
            {projectLoading ? "Loading projects..." : "No Project"}
          </option>

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>

        <p className="form-helper">
          Select a project to organize this task, or leave it unassigned.
        </p>

        {/* Submit */}
        <button type="submit" disabled={saving || projectLoading}>
          {saving
            ? "Saving..."
            : isEditing
              ? "Update Task"
              : "Create Task"}
        </button>

        <Link to="/tasks" className="back-link">
          Back to Dashboard
        </Link>
      </form>
    </div>
  );
}

export default TaskForm;
