"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";

interface Proposal {
  id: string;
  creator: string;
  title: string;
  description: string;
  amount?: string;
  votes: {
    yes: string[];
    no: string[];
  };
  comments: Comment[];
  createdAt: string;
  endsAt: string;
  status: 'active' | 'passed' | 'failed' | 'expired';
}

interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

interface ProposalsTabProps {
  userAddress: string;
}

export function ProposalsTab({ userAddress }: ProposalsTabProps) {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProposal, setNewProposal] = useState({
    title: "",
    description: "",
    amount: ""
  });
  const [expandedProposal, setExpandedProposal] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    loadProposals();
  }, []);

  const loadProposals = () => {
    const stored = localStorage.getItem("clubhouse-proposals");
    if (stored) {
      const parsedProposals = JSON.parse(stored);
      // Update status for expired proposals
      const updatedProposals = parsedProposals.map((proposal: Proposal) => {
        if (new Date() > new Date(proposal.endsAt) && proposal.status === 'active') {
          const yesVotes = proposal.votes.yes.length;
          const noVotes = proposal.votes.no.length;
          proposal.status = yesVotes > noVotes ? 'passed' : 'failed';
        }
        return proposal;
      });
      setProposals(updatedProposals);
      localStorage.setItem("clubhouse-proposals", JSON.stringify(updatedProposals));
    }
  };

  const createProposal = () => {
    if (!newProposal.title.trim() || !newProposal.description.trim()) return;

    const proposal: Proposal = {
      id: crypto.randomUUID(),
      creator: userAddress,
      title: newProposal.title,
      description: newProposal.description,
      amount: newProposal.amount,
      votes: { yes: [], no: [] },
      comments: [],
      createdAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      status: 'active'
    };

    const updatedProposals = [proposal, ...proposals];
    setProposals(updatedProposals);
    localStorage.setItem("clubhouse-proposals", JSON.stringify(updatedProposals));

    setNewProposal({ title: "", description: "", amount: "" });
    setShowCreateForm(false);
  };

  const vote = (proposalId: string, voteType: 'yes' | 'no') => {
    const updatedProposals = proposals.map(proposal => {
      if (proposal.id === proposalId && proposal.status === 'active') {
        // Remove existing vote
        proposal.votes.yes = proposal.votes.yes.filter(addr => addr !== userAddress);
        proposal.votes.no = proposal.votes.no.filter(addr => addr !== userAddress);
        
        // Add new vote
        proposal.votes[voteType].push(userAddress);
      }
      return proposal;
    });

    setProposals(updatedProposals);
    localStorage.setItem("clubhouse-proposals", JSON.stringify(updatedProposals));
  };

  const addComment = (proposalId: string) => {
    if (!newComment.trim()) return;

    const updatedProposals = proposals.map(proposal => {
      if (proposal.id === proposalId) {
        const comment: Comment = {
          id: crypto.randomUUID(),
          author: userAddress,
          text: newComment,
          createdAt: new Date().toISOString()
        };
        proposal.comments.push(comment);
      }
      return proposal;
    });

    setProposals(updatedProposals);
    localStorage.setItem("clubhouse-proposals", JSON.stringify(updatedProposals));
    setNewComment("");
  };

  const getStatusBadge = (proposal: Proposal) => {
    const now = new Date();
    const endDate = new Date(proposal.endsAt);
    
    if (proposal.status === 'active' && now > endDate) {
      return <Badge variant="secondary">Expired</Badge>;
    }
    
    switch (proposal.status) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'passed':
        return <Badge variant="default" className="bg-green-500">Passed</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">Expired</Badge>;
    }
  };

  const hasUserVoted = (proposal: Proposal) => {
    return proposal.votes.yes.includes(userAddress) || proposal.votes.no.includes(userAddress);
  };

  const getUserVote = (proposal: Proposal) => {
    if (proposal.votes.yes.includes(userAddress)) return 'yes';
    if (proposal.votes.no.includes(userAddress)) return 'no';
    return null;
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="space-y-6">
      {/* Create Proposal Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Proposals</CardTitle>
            <Button onClick={() => setShowCreateForm(!showCreateForm)}>
              {showCreateForm ? "Cancel" : "New Proposal"}
            </Button>
          </div>
        </CardHeader>
        {showCreateForm && (
          <CardContent className="space-y-4">
            <Input
              placeholder="Proposal title..."
              value={newProposal.title}
              onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })}
            />
            <Textarea
              placeholder="Describe your proposal..."
              value={newProposal.description}
              onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })}
              rows={3}
            />
            <Input
              placeholder="Amount (optional) - e.g., 1000 $OPEN"
              value={newProposal.amount}
              onChange={(e) => setNewProposal({ ...newProposal, amount: e.target.value })}
            />
            <Button onClick={createProposal} className="w-full">
              Create Proposal
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Proposals List */}
      <div className="space-y-4">
        {proposals.map((proposal) => (
          <Card key={proposal.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{proposal.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    By {formatAddress(proposal.creator)} • {new Date(proposal.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {getStatusBadge(proposal)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>{proposal.description}</p>
              
              {proposal.amount && (
                <div className="p-2 bg-muted rounded-md">
                  <p className="text-sm"><strong>Requested Amount:</strong> {proposal.amount}</p>
                </div>
              )}

              {/* Voting Section */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant={getUserVote(proposal) === 'yes' ? "default" : "outline"}
                    size="sm"
                    onClick={() => vote(proposal.id, 'yes')}
                    disabled={proposal.status !== 'active'}
                    className="flex items-center gap-2"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    Yes ({proposal.votes.yes.length})
                  </Button>
                  <Button
                    variant={getUserVote(proposal) === 'no' ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => vote(proposal.id, 'no')}
                    disabled={proposal.status !== 'active'}
                    className="flex items-center gap-2"
                  >
                    <ThumbsDown className="w-4 h-4" />
                    No ({proposal.votes.no.length})
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedProposal(
                    expandedProposal === proposal.id ? null : proposal.id
                  )}
                  className="flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Comments ({proposal.comments.length})
                </Button>
              </div>

              {proposal.status === 'active' && (
                <p className="text-xs text-muted-foreground">
                  Ends: {new Date(proposal.endsAt).toLocaleDateString()}
                </p>
              )}

              {/* Comments Section */}
              {expandedProposal === proposal.id && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-medium">Comments</h4>
                    
                    {/* Add Comment */}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addComment(proposal.id)}
                      />
                      <Button onClick={() => addComment(proposal.id)} size="sm">
                        Post
                      </Button>
                    </div>

                    {/* Comments List */}
                    {proposal.comments.map((comment) => (
                      <div key={comment.id} className="p-3 bg-muted rounded-md space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{formatAddress(comment.author)}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}

        {proposals.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No proposals yet. Create the first one!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}