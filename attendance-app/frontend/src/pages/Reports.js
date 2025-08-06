import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Assessment,
  TrendingUp,
  Schedule,
  Timer,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { attendanceAPI } from '../services/api';

const Reports = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDays: 0,
    presentDays: 0,
    averageHours: 0,
    totalHours: 0,
  });

  useEffect(() => {
    fetchAttendanceRecords();
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      const response = await attendanceAPI.getMyRecords();
      const recordsData = response.data;
      setRecords(recordsData);
      calculateStats(recordsData);
    } catch (error) {
      console.error('Failed to fetch attendance records:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (recordsData) => {
    const totalDays = recordsData.length;
    const presentDays = recordsData.filter(r => r.check_in_time).length;
    const totalHours = recordsData.reduce((sum, r) => sum + (r.hours_worked || 0), 0);
    const averageHours = presentDays > 0 ? totalHours / presentDays : 0;

    setStats({
      totalDays,
      presentDays,
      averageHours: Math.round(averageHours * 100) / 100,
      totalHours: Math.round(totalHours * 100) / 100,
    });
  };

  const getWeeklyData = () => {
    const weeklyData = {};
    
    records.forEach(record => {
      const date = new Date(record.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { week: weekKey, hours: 0, days: 0 };
      }
      
      if (record.hours_worked) {
        weeklyData[weekKey].hours += record.hours_worked;
        weeklyData[weekKey].days += 1;
      }
    });
    
    return Object.values(weeklyData)
      .sort((a, b) => new Date(a.week) - new Date(b.week))
      .slice(-8) // Last 8 weeks
      .map(item => ({
        ...item,
        week: new Date(item.week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        hours: Math.round(item.hours * 100) / 100,
      }));
  };

  const getAttendanceRate = () => {
    return stats.totalDays > 0 ? Math.round((stats.presentDays / stats.totalDays) * 100) : 0;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const weeklyData = getWeeklyData();

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Assessment sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h4">Attendance Reports</Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Schedule sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Attendance Rate</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {getAttendanceRate()}%
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {stats.presentDays} of {stats.totalDays} days
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Timer sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="h6">Total Hours</Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {stats.totalHours}h
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Last 30 days
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingUp sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="h6">Average Hours</Typography>
              </Box>
              <Typography variant="h4" color="warning.main">
                {stats.averageHours}h
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Per working day
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Schedule sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="h6">Present Days</Typography>
              </Box>
              <Typography variant="h4" color="info.main">
                {stats.presentDays}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Days attended
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Weekly Hours Chart */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Weekly Hours Worked
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="hours" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Records
            </Typography>
            <TableContainer sx={{ maxHeight: 300 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Hours</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.slice(0, 10).map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        {new Date(record.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {record.hours_worked ? `${record.hours_worked}h` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Reports;