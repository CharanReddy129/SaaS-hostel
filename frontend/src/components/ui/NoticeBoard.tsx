interface Notice {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  important: boolean;
}

interface NoticeBoardProps {
  notices: Notice[];
}

export function NoticeBoard({ notices }: NoticeBoardProps) {
  return (
    <div className="space-y-4">
      {notices.map((notice) => (
        <div key={notice.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                {notice.title}
                {notice.important && (
                  <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                    Important
                  </span>
                )}
              </h3>
              <p className="mt-1 text-sm text-gray-600">{notice.content}</p>
            </div>
            <span className="text-xs text-gray-500">
              {new Date(notice.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      ))}
      {notices.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No notices to display
        </div>
      )}
    </div>
  );
}
