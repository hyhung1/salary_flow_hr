import { useQuery, useMutation } from "@tanstack/react-query";
import { SelectEmployee } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Users, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ScrollArea } from "@/components/ui/scroll-area";

interface EmployeeTableProps {
  onAddEmployee?: () => void;
  currentCalculation?: any;
}

export function EmployeeTable({ onAddEmployee, currentCalculation }: EmployeeTableProps) {
  const { toast } = useToast();
  
  const { data: employees = [], isLoading } = useQuery<SelectEmployee[]>({
    queryKey: ["/api/employees"],
  });

  const deleteEmployee = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/employees/${id}`);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({
        title: "Success",
        description: "Employee deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete employee",
        variant: "destructive",
      });
    },
  });

  const addCurrentAsEmployee = useMutation({
    mutationFn: async () => {
      if (!currentCalculation) {
        throw new Error("No calculation available");
      }
      const res = await apiRequest("POST", "/api/employees", currentCalculation);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({
        title: "Success",
        description: "Employee added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add employee",
        variant: "destructive",
      });
    },
  });

  const updateCurrentEmployee = useMutation({
    mutationFn: async (employeeId: string) => {
      if (!currentCalculation) {
        throw new Error("No calculation available");
      }
      const res = await apiRequest("PATCH", `/api/employees/${employeeId}`, currentCalculation);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({
        title: "Success",
        description: "Employee updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update employee",
        variant: "destructive",
      });
    },
  });

  // Check if current calculation matches an existing employee
  const existingEmployee = currentCalculation
    ? employees.find(emp => emp.employeeNo === currentCalculation.employeeNo)
    : null;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <CardTitle>Employee List</CardTitle>
          </div>
          {currentCalculation && (
            isLoading ? (
              <Button
                size="sm"
                disabled={true}
                data-testid="button-loading"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Loading...
              </Button>
            ) : existingEmployee ? (
              <Button
                size="sm"
                onClick={() => updateCurrentEmployee.mutate(existingEmployee.id)}
                disabled={updateCurrentEmployee.isPending}
                data-testid="button-update-employee"
                variant="outline"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Update
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => addCurrentAsEmployee.mutate()}
                disabled={addCurrentAsEmployee.isPending}
                data-testid="button-add-employee"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Add Current
              </Button>
            )
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-[calc(100vh-16rem)]">
          {isLoading ? (
            <div className="text-center text-muted-foreground py-8">
              Loading employees...
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>No employees found</p>
              <p className="text-sm mt-2">Calculate a salary and add it to the list</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky top-0 bg-background">Employee No</TableHead>
                  <TableHead className="sticky top-0 bg-background">Name</TableHead>
                  <TableHead className="sticky top-0 bg-background text-right">Aug's Salary</TableHead>
                  <TableHead className="sticky top-0 bg-background text-right">Total OT hours</TableHead>
                  <TableHead className="sticky top-0 bg-background text-right">Personal Income Tax</TableHead>
                  <TableHead className="sticky top-0 bg-background text-right">Insurance - Employee's pay (10.5%)</TableHead>
                  <TableHead className="sticky top-0 bg-background text-right">Total Net Income</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id} data-testid={`row-employee-${employee.id}`}>
                    <TableCell className="font-medium">
                      {employee.employeeNo}
                    </TableCell>
                    <TableCell>{employee.name}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(employee.augSalary)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(employee.totalOTHours)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(employee.personalIncomeTax)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(employee.employeeInsurance)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(employee.totalNetIncome)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}