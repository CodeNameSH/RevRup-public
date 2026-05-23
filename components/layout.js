
import Menu from './menu';
import styles from './layout.module.css';

export default function Layout({ children }) {

  return (
    <div>
      <Menu></Menu>
      <div className={styles.container}>{children}</div>
      <footer className={styles.footer}>
        <a href="https://34north.net" target="_blank" rel="noopener noreferrer" className={styles.credit}>Built by 34 North</a>
      </footer>
    </div>
    );
}