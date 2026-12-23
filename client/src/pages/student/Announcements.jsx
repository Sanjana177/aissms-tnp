import AnnouncementList from '../../components/AnnouncementList';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import { announcementApi } from '../../services/api';

export default function AnnouncementsFeed() {
  const announcements = useFetch(() => announcementApi.list(), []);
  return (
    <>
      <PageHeader title="Announcements" description="Notices from the Training & Placement Cell." />
      <AsyncContent state={announcements}>
        {({ items }) =>
          items.length === 0 ? <div className="panel"><EmptyState title="No announcements yet" /></div> : <AnnouncementList items={items} />
        }
      </AsyncContent>
    </>
  );
}
