import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, doc, onSnapshot } from "firebase/firestore";

import { db } from "../firebase/firebase";

const SpacesList = () => {
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "projects"), (snap) => {
      setProjects(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsub();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Spaces</h2>

      {projects.length === 0 && <p>No projects created</p>}

      {projects.map((project) => (
        <div
          key={project.id}
          style={{
            padding: "12px",
            background: "#242528",
            marginBottom: "10px",
            cursor: "pointer",
          }}
          onClick={() => navigate(`/spaces/${project.id}`)}
        >
          {project.name}
        </div>
      ))}
    </div>
  );
};

export default SpacesList;
