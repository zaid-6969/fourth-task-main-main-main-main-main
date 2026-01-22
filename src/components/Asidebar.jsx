import { useEffect, useState } from "react";
import "../styles/Aside.scss";
import { NavLink, useNavigate } from "react-router-dom";
import {
  IoPersonCircleOutline,
  IoReorderTwoSharp,
} from "react-icons/io5";
import { IoMdTime } from "react-icons/io";
import { IoIosStarOutline } from "react-icons/io";
import { RiApps2AddLine } from "react-icons/ri";
import { SiSaturn } from "react-icons/si";
import { FiAlignCenter } from "react-icons/fi";
import { BsGrid1X2 } from "react-icons/bs";
import { FaUserFriends } from "react-icons/fa";
import { TbAdjustmentsFilled } from "react-icons/tb";
import { useSelector, useDispatch } from "react-redux";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../firebase/firebase";
import { setSelectedProject } from "../store/projectSlice";

const Asidebar = () => {
  const showBox = useSelector((state) => state.ui.showBox);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [userRole, setUserRole] = useState(null); // 🔥 NEW

  // 🔹 FETCH CURRENT USER ROLE
  useEffect(() => {
    const fetchUserRole = async () => {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) return;

      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        setUserRole(snap.data().role);
      }
    };

    fetchUserRole();
  }, []);

  // 🔹 Fetch projects (unchanged)
  useEffect(() => {
    const fetchProjects = async () => {
      const snapshot = await getDocs(collection(db, "projects"));
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProjects(list);
    };

    fetchProjects();
  }, []);

  // 🔥 DYNAMIC MENU (ADMIN vs USER)
  const asideMenu = [
    {
      icon: <IoPersonCircleOutline />,
      label: "For you",
      path: userRole === "admin" ? "/admin" : "/homeuser",
    },
    { icon: <IoMdTime />, label: "Recent", path: "/recent" },
    { icon: <IoIosStarOutline />, label: "Starred", path: "/starred" },
    { icon: <RiApps2AddLine />, label: "Apps", path: "/apps" },
    { icon: <IoReorderTwoSharp />, label: "Plans", path: "/plans" },
    { icon: <SiSaturn />, label: "Spaces", path: "/spaces" },
    { icon: <FiAlignCenter />, label: "Filters", path: "/filters" },
    { icon: <BsGrid1X2 />, label: "Dashboards", path: "/dashboards" },
    { icon: <FaUserFriends />, label: "Teams", path: "/teams" },
    {
      icon: <TbAdjustmentsFilled />,
      label: "Customize sidebar",
      path: "/settings",
    },
  ];

  return (
    <div
      className="aside-container"
      style={{ display: showBox ? "flex" : "none" }}
    >
      <ul className="aside-menu">
        {asideMenu.map((item, index) => (
          <li key={index} className="aside-item">
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                isActive ? "aside-link active" : "aside-link"
              }
            >
              <span>{item.icon}</span>
              <p>{item.label}</p>
            </NavLink>

            {/* 🔽 PROJECT DROPDOWN (OPTIONAL, KEPT AS IS) */}
            {/* {item.label === "Spaces" && projects.length > 0 && (
              <ul className="aside-submenu">
                {projects.map((project) => (
                  <li
                    key={project.id}
                    className="aside-sub-item"
                    onClick={() => {
                      dispatch(setSelectedProject(project));
                      navigate("/spaces");
                    }}
                  >
                    {project.name}
                  </li>
                ))}
              </ul>
            )} */}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Asidebar;
