
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setStatus("active");
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (project) => {
    setName(project.name);
    setDescription(project.description || "");
    setStatus(project.status);
    setEditingId(project._id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setSaving(true);

      const projectData = {
        name: name.trim(),
        description: description.trim(),
        status,
      };

      if (editingId) {
        await apiRequest(`/projects/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(projectData),
        });
      } else {
        await apiRequest("/projects", {
          method: "POST",
          body: JSON.stringify(projectData),
        });
      }

      resetForm();
      await fetchProjects();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Delete this project? Its tasks will be preserved but unassigned."
    );

    if (!confirmed) return;

    try {
      setError("");

      await apiRequest(`/projects/${id}`, {
        method: "DELETE",
      });

      await fetchProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="dashboard projects-page">
      <header className="dashboard-header">
        <div>
          <h1>My Projects</h1>
          <p>Organize your tasks into projects.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Create Project
        </button>
      </header>

      {error && <p className="error">{error}</p>}

      {showForm && (
        <form className="task-form project-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Project" : "Create Project"}</h2>

          <label>Project Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter project name"
            maxLength={100}
            required
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your project"
            maxLength={1000}
            rows={4}
          />

          <label>Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="active">Active</option>
            <option value="on-hold">On Hold</option>
            <option value="completed">Completed</option>
          </select>

          <div className="project-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Project"
                  : "Create Project"}
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading && <p>Loading projects...</p>}

      {!loading && !error && projects.length === 0 && (
        <div className="empty-state">
          <h3>No projects yet</h3>
          <p>Create your first project to organize your tasks.</p>
        </div>
      )}

      {!loading && projects.length > 0 && (
        <section className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project._id}>
              <div className="project-card-top">
                <span className={`status ${project.status}`}>
                  {project.status}
                </span>

                <span className="project-task-count">
                  {project.taskCount || 0} tasks
                </span>
              </div>

              <h2>{project.name}</h2>

              <p className="project-description">
                {project.description || "No description provided."}
              </p>

              <div className="project-actions">
                <Link to={`/projects/${project._id}`}>
                  View Project
                </Link>

                <button onClick={() => handleEdit(project)}>
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(project._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Projects;
