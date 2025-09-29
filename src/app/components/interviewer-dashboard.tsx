'use client';

import { useState, useMemo } from 'react';
import { useInterviewState, useInterviewDispatch } from '@/contexts/interview-store';
import type { Candidate } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CandidateDetailsDialog } from './candidate-details-dialog';
import { FileQuestion, Trash2, ArrowUpDown } from 'lucide-react';

export function InterviewerDashboard() {
  const { candidates } = useInterviewState();
  const dispatch = useInterviewDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Candidate | 'score'; direction: 'asc' | 'desc' }>({ key: 'score', direction: 'desc' });
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  const completedCandidates = useMemo(() => {
    return candidates.filter(c => c.status === 'completed');
  }, [candidates]);

  const sortedAndFilteredCandidates = useMemo(() => {
    let filtered = completedCandidates.filter(c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      const aValue = a[sortConfig.key as keyof Candidate];
      const bValue = b[sortConfig.key as keyof Candidate];

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [completedCandidates, searchTerm, sortConfig]);

  const requestSort = (key: keyof Candidate | 'score') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this candidate record?')) {
        dispatch({ type: 'DELETE_CANDIDATE', payload: id });
    }
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Candidate Dashboard</h2>
        <Input
          placeholder="Search candidates..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="bg-card rounded-xl shadow-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead onClick={() => requestSort('name')} className="cursor-pointer">
                <div className="flex items-center">
                    Name <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead onClick={() => requestSort('score')} className="cursor-pointer">
                <div className="flex items-center">
                    Score <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead>Summary</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAndFilteredCandidates.length > 0 ? (
              sortedAndFilteredCandidates.map((candidate) => (
                <TableRow key={candidate.id} onClick={() => setSelectedCandidate(candidate)} className="cursor-pointer">
                  <TableCell className="font-medium">{candidate.name}</TableCell>
                  <TableCell>
                    <span className={`font-bold ${candidate.score >= 70 ? 'text-green-600' : candidate.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {candidate.score}/100
                    </span>
                  </TableCell>
                  <TableCell className="max-w-md truncate text-muted-foreground">{candidate.summary}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={(e) => handleDelete(e, candidate.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <FileQuestion className="h-16 w-16 text-muted-foreground/30" />
                    <p className="text-muted-foreground">No completed interviews yet.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CandidateDetailsDialog
        candidate={selectedCandidate}
        open={!!selectedCandidate}
        onOpenChange={(open) => !open && setSelectedCandidate(null)}
      />
    </div>
  );
}
