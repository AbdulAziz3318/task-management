
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";

function ProjectDetails() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(`/projects/${id}`);

        setProject(data.project);
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (loading) return <main className="dashboard">Loading project...</main>;

  if (error) {
    return (
      <main className="dashboard">
        <p className="error">{error}</p>
        <Link to="/projects">Back to Projects</Link>
      </main>
    );
  }

  if (!project) return null;

  return (
    <main className="dashboard">
      <Link to="/projects" className="back-link">
        ← Back to Projects
      </Link>

      <header className="dashboard-header project-details-header">
        <div>
          <h1>{project.name}</h1>
          <p>{project.description || "No description provided."}</p>
        </div>

        <span className={`status ${project.status}`}>
          {project.status}
        </span>
      </header>

      <section className="stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p>{tasks.length}</p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>{tasks.filter((task) => task.status === "completed").length}</p>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <p>{tasks.filter((task) => task.status === "pending").length}</p>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <p>{tasks.filter((task) => task.status === "in-progress").length}</p>
        </div>
      </section>

      <section className="task-section">
        <div className="dashboard-header">
          <h2>Project Tasks</h2>
          <Link
            to={`/tasks/new?projectId=${project._id}`}
            className="add-button"
          >
            + Add Task
          </Link>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks in this project</h3>
            <p>Add a task to start tracking project progress.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <span className={`status ${task.status}`}>
                    {task.status}
                  </span>
                </div>

                <Link to={`/tasks/${task._id}`}>
                  View Details
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ProjectDetails;
