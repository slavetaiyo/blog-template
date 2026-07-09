import { supabase } from '@/lib/supabase';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export const revalidate = 60;

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (!post) {
    notFound();
  }

  // Ensure this post belongs to this site
  if (post.site_id !== process.env.NEXT_PUBLIC_SITE_ID) {
    notFound();
  }

  // Parse the Reddit JSON format
  let parsedContent = null;
  try {
    parsedContent = JSON.parse(post.content);
  } catch (e) {
    // Fallback if not JSON
    parsedContent = {
      original_post: post.content,
      op_username: "anonymous",
      comments: []
    };
  }

  return (
    <div className="bg-[#030303] min-h-screen text-gray-200">
      <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        
        {/* Main Post (OP) */}
        <div className="bg-[#1a1a1b] border border-[#343536] rounded mb-6 flex">
          {/* Upvote Column */}
          <div className="w-10 bg-[#1a1a1b] flex flex-col items-center py-2 rounded-l border-r border-[#343536]">
            <svg className="w-6 h-6 text-gray-500 hover:text-orange-500 cursor-pointer" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4l8 10h-5v6h-6v-6H4z"/></svg>
            <span className="text-sm font-bold text-gray-300 my-1">{Math.floor(Math.random() * 2000) + 500}</span>
            <svg className="w-6 h-6 text-gray-500 hover:text-blue-500 cursor-pointer" fill="currentColor" viewBox="0 0 24 24"><path d="M12 20l-8-10h5V4h6v6h5z"/></svg>
          </div>
          
          <div className="p-4 flex-grow">
            <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
              <span className="font-bold hover:underline cursor-pointer text-gray-300">r/JapaneseNews</span>
              <span>•</span>
              <span className="text-gray-500">Posted by u/{parsedContent.op_username}</span>
              <span>•</span>
              <span className="text-gray-500">{new Date(post.created_at).toLocaleString('ja-JP')}</span>
            </div>
            
            <h1 className="text-2xl font-medium text-gray-100 mb-4">{post.title}</h1>
            
            <div className="prose prose-invert prose-sm max-w-none text-gray-300">
              <ReactMarkdown>{parsedContent.original_post}</ReactMarkdown>
            </div>
            
            <div className="flex items-center text-xs text-gray-400 font-bold gap-4 mt-6">
              <div className="flex items-center gap-1 hover:bg-[#272729] p-2 rounded cursor-pointer">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                {parsedContent.comments?.length || 0} Comments
              </div>
              <div className="flex items-center gap-1 hover:bg-[#272729] p-2 rounded cursor-pointer">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
                Share
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-[#1a1a1b] border border-[#343536] rounded p-4 pl-0">
          {parsedContent.comments && parsedContent.comments.length > 0 ? (
            <div className="space-y-0">
              {parsedContent.comments.map((comment: any, idx: number) => (
                <div key={idx} className="flex">
                  <div className="w-10 flex flex-col items-center pt-2">
                    <svg className="w-5 h-5 text-gray-500 hover:text-orange-500 cursor-pointer" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4l8 10h-5v6h-6v-6H4z"/></svg>
                    <svg className="w-5 h-5 text-gray-500 hover:text-blue-500 cursor-pointer" fill="currentColor" viewBox="0 0 24 24"><path d="M12 20l-8-10h5V4h6v6h5z"/></svg>
                  </div>
                  <div className="flex-grow py-2 pr-4 border-b border-[#343536] last:border-0">
                    <div className="text-xs text-gray-400 mb-1">
                      <span className="font-bold text-gray-300">u/{comment.username}</span>
                      <span className="mx-2">•</span>
                      <span>{comment.upvotes} points</span>
                    </div>
                    <div className="text-sm text-gray-200">
                      {comment.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-10 pl-4">No comments yet</p>
          )}
        </div>

      </div>
    </div>
  );
}
