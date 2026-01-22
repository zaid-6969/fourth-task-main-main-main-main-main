import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import SupportCard from "../components/Card";

const AdminPage = () => {
  const [projectName, setProjectName] = useState("");
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 EDIT
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  // 🔹 FETCH USERS
  const fetchUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    const list = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setUsers(list);
  };

  // 🔹 FETCH PROJECTS (ADMIN SEES ALL)
  const fetchProjects = async () => {
    const snap = await getDocs(collection(db, "projects"));
    const list = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setProjects(list);
  };

  useEffect(() => {
    fetchUsers();
    fetchProjects();
  }, []);

  // 🔹 CREATE PROJECT WITH USER ASSIGN
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName || !selectedUser) return;

    const user = users.find((u) => u.id === selectedUser);

    setLoading(true);
    try {
      await addDoc(collection(db, "projects"), {
        name: projectName,
        assignedUserId: user.id,
        assignedUserName: user.name,
        createdAt: serverTimestamp(),
      });

      setProjectName("");
      setSelectedUser("");
      fetchProjects();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // 🔹 DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await deleteDoc(doc(db, "projects", id));
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // 🔹 UPDATE NAME
  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    await updateDoc(doc(db, "projects", id), {
      name: editName,
    });

    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, name: editName } : p
      )
    );

    setEditingId(null);
    setEditName("");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin – Create Project</h2>

      {/* CREATE */}
      <form onSubmit={handleCreateProject}>
        <input
          type="text"
          placeholder="Project name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />

        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          <option value="">Assign User</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        <button type="submit" disabled={loading}>
          Create Project
        </button>
      </form>

      {/* USERS LIST */}
      <h3 style={{ marginTop: "30px" }}>All Users</h3>
      {users.map((user) => (
        <p key={user.id}>👤 {user.name || user.email}</p>
      ))}

      {/* PROJECTS */}
      <h3 style={{ marginTop: "30px" }}>All Projects</h3>
      <div className="card-container">
        {projects.map((project) => (
          <SupportCard
            key={project.id}
            showDelete
            onDelete={() => handleDelete(project.id)}
          >
            {editingId === project.id ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <button onClick={() => handleUpdate(project.id)}>
                  Save
                </button>
              </>
            ) : (
              <>
                <h4>{project.name}</h4>
                <p>Assigned to: {project.assignedUserName}</p>

                <button
                  onClick={() => {
                    setEditingId(project.id);
                    setEditName(project.name);
                  }}
                >
                  Rename
                </button>
              </>
            )}
          </SupportCard>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
